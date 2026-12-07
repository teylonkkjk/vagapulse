"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { JobApplication, JobStatus, WorkMode } from "@/lib/types";
import { MatchRing } from "./MatchRing";

interface KanbanTabProps {
  jobs: JobApplication[];
  onCreateClick: () => void;
  onEditClick: (job: JobApplication) => void;
  onMoveStatus: (jobId: number, status: JobStatus) => Promise<void>;
  onDelete: (jobId: number) => Promise<void>;
  onRecalculateAll: () => Promise<void>;
}

const COLUMNS: { id: JobStatus; label: string; dot: string }[] = [
  { id: "saved", label: "Salva", dot: "bg-slate-400" },
  { id: "applied", label: "Aplicada", dot: "bg-indigo-400" },
  { id: "interview", label: "Entrevista", dot: "bg-amber-400" },
  { id: "offer", label: "Oferta", dot: "bg-emerald-400" },
  { id: "rejected", label: "Rejeitada", dot: "bg-rose-400" },
];

const WORK_MODE_LABEL: Record<WorkMode, string> = {
  remote: "Remoto",
  hybrid: "Híbrido",
  onsite: "Presencial",
};

export function KanbanTab({
  jobs,
  onCreateClick,
  onEditClick,
  onMoveStatus,
  onDelete,
  onRecalculateAll,
}: KanbanTabProps) {
  const [search, setSearch] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [recalculating, setRecalculating] = useState(false);

  const filteredJobs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return jobs.filter((job) => {
      if (workModeFilter !== "all" && job.work_mode !== workModeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        job.company.toLowerCase().includes(q) ||
        job.role.toLowerCase().includes(q) ||
        job.required_skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [jobs, search, workModeFilter]);

  const activeDetail = selectedJob
    ? jobs.find((j) => j.id === selectedJob.id) || selectedJob
    : null;

  const handleRecalc = async () => {
    setRecalculating(true);
    try {
      await onRecalculateAll();
    } finally {
      setRecalculating(false);
    }
  };

  const handleDrop = async (targetStatus: JobStatus) => {
    if (draggingId === null) return;
    const job = jobs.find((j) => j.id === draggingId);
    setDraggingId(null);
    if (job && job.status !== targetStatus) {
      await onMoveStatus(job.id, targetStatus);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Candidaturas</h1>
          <p className="text-sm text-slate-400">
            Arraste os cards entre etapas ou clique em uma vaga para ver o
            diagnóstico completo de match.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRecalc}
            disabled={recalculating}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-indigo-500/50 transition disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${recalculating ? "animate-spin" : ""}`} />
            Recalcular Matches
          </button>

          <button
            type="button"
            onClick={onCreateClick}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Nova Vaga
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por empresa, cargo ou skill (ex: FastAPI)..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Todas modalidades</option>
            <option value="remote">Remoto</option>
            <option value="hybrid">Híbrido</option>
            <option value="onsite">Presencial</option>
          </select>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              viewMode === "kanban"
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              viewMode === "list"
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Lista
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {COLUMNS.map((col) => {
            const colJobs = filteredJobs.filter((j) => j.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(col.id)}
                className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-3 min-h-[360px] flex flex-col gap-3"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                    <h3 className="text-sm font-semibold text-white">
                      {col.label}
                    </h3>
                  </div>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                    {colJobs.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colJobs.map((job) => (
                    <div
                      key={job.id}
                      draggable
                      onDragStart={() => setDraggingId(job.id)}
                      onDragEnd={() => setDraggingId(null)}
                      onClick={() => setSelectedJob(job)}
                      className="cursor-pointer rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 hover:border-indigo-500/50 transition group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-indigo-300 truncate">
                            {job.company}
                          </p>
                          <h4 className="text-sm font-semibold text-white leading-snug mt-0.5 line-clamp-2">
                            {job.role}
                          </h4>
                        </div>
                        <MatchRing score={job.match_score} size={44} strokeWidth={4} />
                      </div>

                      <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{job.location}</span>
                        <span>•</span>
                        <span>{WORK_MODE_LABEL[job.work_mode]}</span>
                      </div>

                      {job.missing_skills.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {job.missing_skills.slice(0, 2).map((skill) => (
                            <span
                              key={skill}
                              className="rounded bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300"
                            >
                              Gap: {skill}
                            </span>
                          ))}
                          {job.missing_skills.length > 2 && (
                            <span className="text-[10px] text-slate-500 px-1 py-0.5">
                              +{job.missing_skills.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {colJobs.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                      Solte uma vaga aqui
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-900">
              <tr>
                <th className="px-4 py-3">Empresa / Cargo</th>
                <th className="px-4 py-3">Modalidade</th>
                <th className="px-4 py-3">Estágio</th>
                <th className="px-4 py-3">Match</th>
                <th className="px-4 py-3">Gaps</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredJobs.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className="hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{job.role}</p>
                    <p className="text-xs text-indigo-300">{job.company}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    {WORK_MODE_LABEL[job.work_mode]}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={job.status}
                      onChange={(e) =>
                        onMoveStatus(job.id, e.target.value as JobStatus)
                      }
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-emerald-400">
                      {job.match_score}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-amber-300">
                    {job.missing_skills.slice(0, 3).join(", ") || "Nenhum"}
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onEditClick(job)}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(job.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Drawer / Modal */}
      {activeDetail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-xl h-full overflow-y-auto border-l border-slate-800 bg-slate-900 p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  {activeDetail.company}
                </p>
                <h2 className="text-xl font-bold text-white mt-0.5">
                  {activeDetail.role}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {activeDetail.location} • {WORK_MODE_LABEL[activeDetail.work_mode]}
                  {activeDetail.salary_min || activeDetail.salary_max
                    ? ` • R$ ${activeDetail.salary_min ?? "?"} - ${activeDetail.salary_max ?? "?"}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="flex items-center gap-4">
                <MatchRing score={activeDetail.match_score} size={64} strokeWidth={6} />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Compatibilidade com seu currículo
                  </p>
                  <p className="text-xs text-slate-400">
                    {activeDetail.matched_skills.length} de{" "}
                    {activeDetail.required_skills.length} skills encontradas
                  </p>
                </div>
              </div>

              <select
                value={activeDetail.status}
                onChange={(e) =>
                  onMoveStatus(activeDetail.id, e.target.value as JobStatus)
                }
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-white"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Skills Compatíveis ({activeDetail.matched_skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeDetail.matched_skills.length > 0 ? (
                    activeDetail.matched_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">Nenhuma ainda</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2.5">
                  <XCircle className="h-4 w-4" />
                  Gaps / Faltantes ({activeDetail.missing_skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeDetail.missing_skills.length > 0 ? (
                    activeDetail.missing_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-300">
                      Cobertura completa!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {activeDetail.suggestions.length > 0 && (
              <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <Sparkles className="h-4 w-4" />
                  Sugestões para aumentar suas chances
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                  {activeDetail.suggestions.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeDetail.notes && (
              <div className="space-y-1">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Anotações
                </h4>
                <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 whitespace-pre-wrap">
                  {activeDetail.notes}
                </p>
              </div>
            )}

            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Descrição da Vaga
              </h4>
              <p className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                {activeDetail.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onEditClick(activeDetail);
                    setSelectedJob(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onDelete(activeDetail.id);
                    setSelectedJob(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </button>
              </div>

              {activeDetail.job_url && (
                <a
                  href={activeDetail.job_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Abrir Vaga Original
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
