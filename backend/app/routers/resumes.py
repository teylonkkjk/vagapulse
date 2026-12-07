from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Resume, User
from app.schemas import ResumeOut, ResumeTextCreate
from app.security import get_current_user
from app.services.matcher import extract_skills, infer_seniority
from app.services.pdf_parser import extract_text_from_pdf_bytes
from app.tasks import recalculate_user_matches_task

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB


def _deactivate_existing_resumes(db: Session, user_id: int) -> None:
    db.execute(update(Resume).where(Resume.user_id == user_id).values(is_active=False))


@router.get("", response_model=list[ResumeOut])
def list_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resumes = db.scalars(
        select(Resume).where(Resume.user_id == current_user.id).order_by(Resume.created_at.desc())
    ).all()
    return list(resumes)


@router.post("/text", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def create_resume_from_text(
    payload: ResumeTextCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    skills, by_category = extract_skills(payload.raw_text)
    if payload.activate:
        _deactivate_existing_resumes(db, current_user.id)

    resume = Resume(
        user_id=current_user.id,
        title=payload.title.strip(),
        filename=None,
        raw_text=payload.raw_text.strip(),
        extracted_skills=skills,
        skills_by_category=by_category,
        seniority_hint=infer_seniority(payload.raw_text),
        status="completed",
        is_active=payload.activate,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    if payload.activate:
        recalculate_user_matches_task.delay(current_user.id)

    return resume


@router.post("/upload", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
async def upload_resume_pdf(
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
    activate: bool = Form(default=True),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    filename = file.filename or "curriculo.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Envie apenas arquivos no formato PDF (.pdf).",
        )

    content = await file.read()
    if len(content) > MAX_PDF_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="O arquivo excede o limite de 5 MB.",
        )

    try:
        extracted_text = extract_text_from_pdf_bytes(content)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc

    skills, by_category = extract_skills(extracted_text)
    if activate:
        _deactivate_existing_resumes(db, current_user.id)

    clean_title = (title or filename.rsplit(".", 1)[0]).strip()[:180] or "Meu Currículo"
    resume = Resume(
        user_id=current_user.id,
        title=clean_title,
        filename=filename,
        raw_text=extracted_text,
        extracted_skills=skills,
        skills_by_category=by_category,
        seniority_hint=infer_seniority(extracted_text),
        status="completed",
        is_active=activate,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    if activate:
        recalculate_user_matches_task.delay(current_user.id)

    return resume


@router.patch("/{resume_id}/activate", response_model=ResumeOut)
def activate_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.scalar(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Currículo não encontrado.")

    _deactivate_existing_resumes(db, current_user.id)
    resume.is_active = True
    db.commit()
    db.refresh(resume)

    recalculate_user_matches_task.delay(current_user.id)
    return resume


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.scalar(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Currículo não encontrado.")

    was_active = resume.is_active
    db.delete(resume)
    db.commit()

    if was_active:
        next_resume = db.scalar(
            select(Resume).where(Resume.user_id == current_user.id).order_by(Resume.created_at.desc())
        )
        if next_resume:
            next_resume.is_active = True
            db.commit()
        recalculate_user_matches_task.delay(current_user.id)
