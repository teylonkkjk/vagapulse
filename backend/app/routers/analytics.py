from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import JobApplication, Resume, User
from app.schemas import AnalyticsOverview, FunnelStageMetric, SkillDemandMetric
from app.security import get_current_user
from app.services.skills_catalog import SKILL_CATEGORY_MAP

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

FUNNEL_STAGES = (
    ("saved", "Salva"),
    ("applied", "Aplicada"),
    ("interview", "Entrevista"),
    ("offer", "Oferta"),
    ("rejected", "Rejeitada"),
)


@router.get("/overview", response_model=AnalyticsOverview)
def get_analytics_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    jobs = db.scalars(select(JobApplication).where(JobApplication.user_id == current_user.id)).all()
    active_resume = db.scalar(
        select(Resume)
        .where(Resume.user_id == current_user.id, Resume.is_active.is_(True))
        .order_by(Resume.created_at.desc())
    )

    total_jobs = len(jobs)
    avg_match = round(sum(j.match_score for j in jobs) / total_jobs, 1) if total_jobs else 0.0

    applied_count = sum(1 for j in jobs if j.status in ("applied", "interview", "offer", "rejected"))
    interview_or_offer = sum(1 for j in jobs if j.status in ("interview", "offer"))
    interview_rate = round((interview_or_offer / applied_count) * 100, 1) if applied_count else 0.0

    status_counts = Counter(j.status for j in jobs)
    funnel = [
        FunnelStageMetric(status=key, label=label, count=status_counts.get(key, 0))
        for key, label in FUNNEL_STAGES
    ]

    resume_skills = set(active_resume.extracted_skills if active_resume else [])
    demand_counter: Counter[str] = Counter()
    missing_counter: Counter[str] = Counter()

    for job in jobs:
        for skill in job.required_skills or []:
            demand_counter[skill] += 1
        for skill in job.missing_skills or []:
            missing_counter[skill] += 1

    top_demanded = [
        SkillDemandMetric(
            skill=skill,
            category=SKILL_CATEGORY_MAP.get(skill, "Geral"),
            demand_count=count,
            has_skill=skill in resume_skills,
        )
        for skill, count in demand_counter.most_common(12)
    ]

    top_missing = [
        SkillDemandMetric(
            skill=skill,
            category=SKILL_CATEGORY_MAP.get(skill, "Geral"),
            demand_count=count,
            has_skill=False,
        )
        for skill, count in missing_counter.most_common(8)
    ]

    return AnalyticsOverview(
        total_jobs=total_jobs,
        avg_match_score=avg_match,
        interview_rate_pct=interview_rate,
        active_resume_title=active_resume.title if active_resume else None,
        active_resume_skills_count=len(resume_skills),
        funnel=funnel,
        top_demanded_skills=top_demanded,
        top_missing_skills=top_missing,
    )
