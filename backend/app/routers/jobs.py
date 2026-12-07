from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import JobApplication, Resume, User
from app.schemas import (
    JobCreate,
    JobOut,
    JobStatusUpdate,
    JobUpdate,
    MatchAnalysisRequest,
    MatchAnalysisResponse,
)
from app.security import get_current_user
from app.services.matcher import evaluate_match
from app.tasks import recalculate_user_matches_task

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


def _get_active_resume(db: Session, user_id: int, resume_id: int | None = None) -> Resume | None:
    if resume_id is not None:
        return db.scalar(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))
    return db.scalar(
        select(Resume)
        .where(Resume.user_id == user_id, Resume.is_active.is_(True))
        .order_by(Resume.created_at.desc())
    )


@router.get("", response_model=list[JobOut])
def list_jobs(
    status_filter: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    work_mode: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    stmt = select(JobApplication).where(JobApplication.user_id == current_user.id)
    if status_filter:
        stmt = stmt.where(JobApplication.status == status_filter)
    if work_mode:
        stmt = stmt.where(JobApplication.work_mode == work_mode)

    jobs = db.scalars(stmt.order_by(JobApplication.updated_at.desc())).all()
    if search:
        term = search.lower().strip()
        jobs = [
            j
            for j in jobs
            if term in j.company.lower()
            or term in j.role.lower()
            or any(term in skill.lower() for skill in (j.required_skills or []))
        ]
    return list(jobs)


@router.post("/analyze", response_model=MatchAnalysisResponse)
def analyze_job_description(
    payload: MatchAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = _get_active_resume(db, current_user.id, payload.resume_id)
    evaluation = evaluate_match(
        resume_text=resume.raw_text if resume else None,
        resume_skills=resume.extracted_skills if resume else None,
        job_description=payload.description,
    )
    return MatchAnalysisResponse(
        match_score=evaluation.match_score,
        skill_coverage_pct=evaluation.skill_coverage_pct,
        lexical_similarity_pct=evaluation.lexical_similarity_pct,
        required_skills=evaluation.required_skills,
        matched_skills=evaluation.matched_skills,
        missing_skills=evaluation.missing_skills,
        suggestions=evaluation.suggestions,
        resume_title=resume.title if resume else None,
    )


@router.post("/recalculate")
def recalculate_all_matches(
    current_user: User = Depends(get_current_user),
):
    result = recalculate_user_matches_task.delay(current_user.id)
    return {
        "queued": True,
        "task_id": getattr(result, "id", None),
        "message": "Recálculo de matches disparado com sucesso.",
    }


@router.post("", response_model=JobOut, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    active_resume = _get_active_resume(db, current_user.id)
    evaluation = evaluate_match(
        resume_text=active_resume.raw_text if active_resume else None,
        resume_skills=active_resume.extracted_skills if active_resume else None,
        job_description=payload.description,
    )

    applied_at = datetime.now(timezone.utc) if payload.status != "saved" else None
    job = JobApplication(
        user_id=current_user.id,
        company=payload.company.strip(),
        role=payload.role.strip(),
        location=payload.location.strip(),
        work_mode=payload.work_mode,
        salary_min=payload.salary_min,
        salary_max=payload.salary_max,
        job_url=payload.job_url.strip() if payload.job_url else None,
        description=payload.description.strip(),
        status=payload.status,
        notes=payload.notes.strip() if payload.notes else None,
        required_skills=evaluation.required_skills,
        matched_skills=evaluation.matched_skills,
        missing_skills=evaluation.missing_skills,
        match_score=evaluation.match_score,
        suggestions=evaluation.suggestions,
        applied_at=applied_at,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=JobOut)
def update_job(
    job_id: int,
    payload: JobUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.scalar(
        select(JobApplication).where(JobApplication.id == job_id, JobApplication.user_id == current_user.id)
    )
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vaga não encontrada.")

    data = payload.model_dump(exclude_unset=True)
    description_changed = "description" in data and data["description"] != job.description

    for field, value in data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(job, field, value)

    if job.status != "saved" and job.applied_at is None:
        job.applied_at = datetime.now(timezone.utc)

    if description_changed:
        active_resume = _get_active_resume(db, current_user.id)
        evaluation = evaluate_match(
            resume_text=active_resume.raw_text if active_resume else None,
            resume_skills=active_resume.extracted_skills if active_resume else None,
            job_description=job.description,
        )
        job.required_skills = evaluation.required_skills
        job.matched_skills = evaluation.matched_skills
        job.missing_skills = evaluation.missing_skills
        job.match_score = evaluation.match_score
        job.suggestions = evaluation.suggestions

    db.commit()
    db.refresh(job)
    return job


@router.patch("/{job_id}/status", response_model=JobOut)
def update_job_status(
    job_id: int,
    payload: JobStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.scalar(
        select(JobApplication).where(JobApplication.id == job_id, JobApplication.user_id == current_user.id)
    )
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vaga não encontrada.")

    job.status = payload.status
    if payload.status != "saved" and job.applied_at is None:
        job.applied_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.scalar(
        select(JobApplication).where(JobApplication.id == job_id, JobApplication.user_id == current_user.id)
    )
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vaga não encontrada.")

    db.delete(job)
    db.commit()
