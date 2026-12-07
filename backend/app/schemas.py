from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

JobStatus = Literal["saved", "applied", "interview", "offer", "rejected"]
WorkMode = Literal["remote", "hybrid", "onsite"]


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    is_demo: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ResumeTextCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    raw_text: str = Field(min_length=20)
    activate: bool = True


class ResumeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    filename: str | None
    raw_text: str
    extracted_skills: list[str]
    skills_by_category: dict[str, list[str]]
    seniority_hint: str
    status: str
    is_active: bool
    created_at: datetime


class MatchAnalysisRequest(BaseModel):
    description: str = Field(min_length=20)
    resume_id: int | None = None


class MatchAnalysisResponse(BaseModel):
    match_score: int
    skill_coverage_pct: int
    lexical_similarity_pct: int
    required_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    suggestions: list[str]
    resume_title: str | None = None


class JobCreate(BaseModel):
    company: str = Field(min_length=1, max_length=150)
    role: str = Field(min_length=2, max_length=180)
    location: str = Field(default="Brasil", max_length=150)
    work_mode: WorkMode = "remote"
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    job_url: str | None = Field(default=None, max_length=500)
    description: str = Field(min_length=20)
    status: JobStatus = "saved"
    notes: str | None = None


class JobUpdate(BaseModel):
    company: str | None = Field(default=None, min_length=1, max_length=150)
    role: str | None = Field(default=None, min_length=2, max_length=180)
    location: str | None = Field(default=None, max_length=150)
    work_mode: WorkMode | None = None
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    job_url: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, min_length=20)
    status: JobStatus | None = None
    notes: str | None = None


class JobStatusUpdate(BaseModel):
    status: JobStatus


class JobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company: str
    role: str
    location: str
    work_mode: str
    salary_min: int | None
    salary_max: int | None
    job_url: str | None
    description: str
    status: str
    notes: str | None
    required_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    match_score: int
    suggestions: list[str]
    applied_at: datetime | None
    created_at: datetime
    updated_at: datetime


class FunnelStageMetric(BaseModel):
    status: str
    label: str
    count: int


class SkillDemandMetric(BaseModel):
    skill: str
    category: str
    demand_count: int
    has_skill: bool


class AnalyticsOverview(BaseModel):
    total_jobs: int
    avg_match_score: float
    interview_rate_pct: float
    active_resume_title: str | None
    active_resume_skills_count: int
    funnel: list[FunnelStageMetric]
    top_demanded_skills: list[SkillDemandMetric]
    top_missing_skills: list[SkillDemandMetric]
