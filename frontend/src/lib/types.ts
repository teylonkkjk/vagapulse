export type JobStatus = "saved" | "applied" | "interview" | "offer" | "rejected";
export type WorkMode = "remote" | "hybrid" | "onsite";

export interface User {
  id: number;
  name: string;
  email: string;
  is_demo: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Resume {
  id: number;
  title: string;
  filename: string | null;
  raw_text: string;
  extracted_skills: string[];
  skills_by_category: Record<string, string[]>;
  seniority_hint: string;
  status: string;
  is_active: boolean;
  created_at: string;
}

export interface JobApplication {
  id: number;
  company: string;
  role: string;
  location: string;
  work_mode: WorkMode;
  salary_min: number | null;
  salary_max: number | null;
  job_url: string | null;
  description: string;
  status: JobStatus;
  notes: string | null;
  required_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  match_score: number;
  suggestions: string[];
  applied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobCreateInput {
  company: string;
  role: string;
  location: string;
  work_mode: WorkMode;
  salary_min?: number | null;
  salary_max?: number | null;
  job_url?: string | null;
  description: string;
  status: JobStatus;
  notes?: string | null;
}

export interface MatchAnalysisResponse {
  match_score: number;
  skill_coverage_pct: number;
  lexical_similarity_pct: number;
  required_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  suggestions: string[];
  resume_title: string | null;
}

export interface FunnelStageMetric {
  status: JobStatus;
  label: string;
  count: number;
}

export interface SkillDemandMetric {
  skill: string;
  category: string;
  demand_count: number;
  has_skill: boolean;
}

export interface AnalyticsOverview {
  total_jobs: number;
  avg_match_score: number;
  interview_rate_pct: number;
  active_resume_title: string | null;
  active_resume_skills_count: number;
  funnel: FunnelStageMetric[];
  top_demanded_skills: SkillDemandMetric[];
  top_missing_skills: SkillDemandMetric[];
}
