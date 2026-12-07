"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnalyticsTab } from "@/components/AnalyticsTab";
import { JobModal } from "@/components/JobModal";
import { KanbanTab } from "@/components/KanbanTab";
import { QuickAnalyzerTab } from "@/components/QuickAnalyzerTab";
import { ResumesTab } from "@/components/ResumesTab";
import { DashboardTab, Sidebar } from "@/components/Sidebar";
import { api, getStoredToken, setStoredToken } from "@/lib/api";
import {
  AnalyticsOverview,
  JobApplication,
  JobCreateInput,
  JobStatus,
  Resume,
  User,
} from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("analytics");
  const [user, setUser] = useState<User | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [prefillDesc, setPrefillDesc] = useState<string | undefined>(undefined);

  const loadAll = useCallback(async () => {
    const [me, resumesData, jobsData, overviewData] = await Promise.all([
      api.getMe(),
      api.listResumes(),
      api.listJobs(),
      api.getAnalyticsOverview(),
    ]);
    setUser(me);
    setResumes(resumesData);
    setJobs(jobsData);
    setOverview(overviewData);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/");
      return;
    }
    loadAll()
      .catch(() => {
        setStoredToken(null);
        router.replace("/");
      })
      .finally(() => setLoading(false));
  }, [loadAll, router]);

  const handleLogout = () => {
    setStoredToken(null);
    router.push("/");
  };

  const handleSaveJob = async (data: JobCreateInput, existingId?: number) => {
    if (existingId) {
      await api.updateJob(existingId, data);
    } else {
      await api.createJob(data);
    }
    await loadAll();
  };

  const handleMoveStatus = async (jobId: number, status: JobStatus) => {
    await api.updateJobStatus(jobId, status);
    await loadAll();
  };

  const handleDeleteJob = async (jobId: number) => {
    await api.deleteJob(jobId);
    await loadAll();
  };

  const handleRecalculateAll = async () => {
    await api.recalculateMatches();
    await loadAll();
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-sm text-slate-400">
        Carregando painel VagaPulse...
      </div>
    );
  }

  const activeResume = resumes.find((r) => r.is_active) ?? null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        user={user}
        activeResume={activeResume}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          {activeTab === "analytics" && (
            <AnalyticsTab
              overview={overview}
              onGoToResumes={() => setActiveTab("resumes")}
              onGoToKanban={() => setActiveTab("kanban")}
            />
          )}

          {activeTab === "kanban" && (
            <KanbanTab
              jobs={jobs}
              onCreateClick={() => {
                setEditingJob(null);
                setPrefillDesc(undefined);
                setJobModalOpen(true);
              }}
              onEditClick={(job) => {
                setEditingJob(job);
                setPrefillDesc(undefined);
                setJobModalOpen(true);
              }}
              onMoveStatus={handleMoveStatus}
              onDelete={handleDeleteJob}
              onRecalculateAll={handleRecalculateAll}
            />
          )}

          {activeTab === "resumes" && (
            <ResumesTab resumes={resumes} onRefresh={loadAll} />
          )}

          {activeTab === "analyzer" && (
            <QuickAnalyzerTab
              onSaveAsJob={(description) => {
                setEditingJob(null);
                setPrefillDesc(description);
                setJobModalOpen(true);
                setActiveTab("kanban");
              }}
            />
          )}
        </div>
      </main>

      <JobModal
        open={jobModalOpen}
        initialJob={editingJob}
        prefillDescription={prefillDesc}
        onClose={() => setJobModalOpen(false)}
        onSave={handleSaveJob}
      />
    </div>
  );
}
