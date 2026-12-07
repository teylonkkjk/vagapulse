import {
  AnalyticsOverview,
  JobApplication,
  JobCreateInput,
  JobStatus,
  MatchAnalysisResponse,
  Resume,
  TokenResponse,
  User,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

const TOKEN_STORAGE_KEY = "vagapulse_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    let detail = `Erro ${res.status}`;
    try {
      const payload = await res.json();
      detail = payload.detail || detail;
    } catch {
      // ignora parse de erro não-JSON
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  loginDemo: () => request<TokenResponse>("/api/auth/demo", { method: "POST" }),
  login: (email: string, password: string) =>
    request<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<TokenResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  getMe: () => request<User>("/api/auth/me"),

  // Resumes
  listResumes: () => request<Resume[]>("/api/resumes"),
  createResumeText: (title: string, raw_text: string, activate = true) =>
    request<Resume>("/api/resumes/text", {
      method: "POST",
      body: JSON.stringify({ title, raw_text, activate }),
    }),
  uploadResumePdf: (file: File, title?: string, activate = true) => {
    const form = new FormData();
    form.append("file", file);
    if (title) form.append("title", title);
    form.append("activate", String(activate));
    return request<Resume>("/api/resumes/upload", {
      method: "POST",
      body: form,
    });
  },
  activateResume: (id: number) =>
    request<Resume>(`/api/resumes/${id}/activate`, { method: "PATCH" }),
  deleteResume: (id: number) =>
    request<void>(`/api/resumes/${id}`, { method: "DELETE" }),

  // Jobs
  listJobs: () => request<JobApplication[]>("/api/jobs"),
  createJob: (data: JobCreateInput) =>
    request<JobApplication>("/api/jobs", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateJob: (id: number, data: Partial<JobCreateInput>) =>
    request<JobApplication>(`/api/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  updateJobStatus: (id: number, status: JobStatus) =>
    request<JobApplication>(`/api/jobs/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteJob: (id: number) =>
    request<void>(`/api/jobs/${id}`, { method: "DELETE" }),
  analyzeJob: (description: string, resume_id?: number) =>
    request<MatchAnalysisResponse>("/api/jobs/analyze", {
      method: "POST",
      body: JSON.stringify({ description, resume_id: resume_id ?? null }),
    }),
  recalculateMatches: () =>
    request<{ queued: boolean; message: string }>("/api/jobs/recalculate", {
      method: "POST",
    }),

  // Analytics
  getAnalyticsOverview: () => request<AnalyticsOverview>("/api/analytics/overview"),
};
