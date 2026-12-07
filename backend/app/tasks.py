from sqlalchemy import select

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models import JobApplication, Resume
from app.services.matcher import evaluate_match, extract_skills, infer_seniority


@celery_app.task(name="vagapulse.parse_resume_and_recalculate")
def parse_resume_and_recalculate_task(resume_id: int) -> dict:
    db = SessionLocal()
    try:
        resume = db.get(Resume, resume_id)
        if not resume:
            return {"status": "not_found", "resume_id": resume_id}

        skills, by_category = extract_skills(resume.raw_text)
        resume.extracted_skills = skills
        resume.skills_by_category = by_category
        resume.seniority_hint = infer_seniority(resume.raw_text)
        resume.status = "completed"
        db.commit()

        updated_jobs = _recalculate_jobs_for_user(db, resume.user_id, resume)
        return {
            "status": "completed",
            "resume_id": resume_id,
            "skills_count": len(skills),
            "recalculated_jobs": updated_jobs,
        }
    finally:
        db.close()


@celery_app.task(name="vagapulse.recalculate_user_matches")
def recalculate_user_matches_task(user_id: int) -> dict:
    db = SessionLocal()
    try:
        active_resume = db.scalar(
            select(Resume)
            .where(Resume.user_id == user_id, Resume.is_active.is_(True))
            .order_by(Resume.created_at.desc())
        )
        updated_jobs = _recalculate_jobs_for_user(db, user_id, active_resume)
        return {"status": "completed", "user_id": user_id, "recalculated_jobs": updated_jobs}
    finally:
        db.close()


def _recalculate_jobs_for_user(db, user_id: int, active_resume: Resume | None) -> int:
    jobs = db.scalars(select(JobApplication).where(JobApplication.user_id == user_id)).all()
    for job in jobs:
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
    return len(jobs)
