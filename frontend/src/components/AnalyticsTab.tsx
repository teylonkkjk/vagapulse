"use client";

import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnalyticsOverview } from "@/lib/types";

interface AnalyticsTabProps {
  overview: AnalyticsOverview | null;
  onGoToResumes: () => void;
  onGoToKanban: () => void;
}

const FUNNEL_COLORS: Record<string, string> = {
  saved: "#64748b",
  applied: "#6366f1",
  interview: "#f59e0b",
  offer: "#10b981",
  rejected: "#f43f5e",
};

export function AnalyticsTab({
  overview,
  onGoToResumes,
  onGoToKanban,
}: AnalyticsTabProps) {
  if (!overview) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
        Carregando métricas...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Visão Geral</h1>
          <p className="text-sm text-slate-400">
            Acompanhe sua taxa de resposta, média de aderência e skills mais
            cobradas pelo mercado.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToKanban}
          className="self-start sm:self-auto rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition"
        >
          Abrir Quadro Kanban
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Vagas Monitoradas
            </span>
            <Briefcase className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {overview.total_jobs}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Distribuídas no funil de candidaturas
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Match Médio
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {overview.avg_match_score}%
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Baseado no currículo ativo atual
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Taxa de Entrevista
            </span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-400">
            {overview.interview_rate_pct}%
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Entrevistas + ofertas sobre vagas aplicadas
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Skills no Currículo
            </span>
            <FileCheck2 className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {overview.active_resume_skills_count}
          </p>
          <p className="mt-1 text-xs text-slate-400 truncate">
            {overview.active_resume_title || (
              <button
                type="button"
                onClick={onGoToResumes}
                className="text-amber-300 hover:underline"
              >
                Subir currículo agora →
              </button>
            )}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-base font-semibold text-white">
            Funil de Candidaturas
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Quantidade de vagas em cada etapa do processo seletivo
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.funnel} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "0.75rem",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="count" name="Vagas" radius={[6, 6, 0, 0]}>
                  {overview.funnel.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={FUNNEL_COLORS[entry.status] || "#6366f1"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Top Skills Mais Pedidas nas Vagas
              </h2>
              <p className="text-xs text-slate-400">
                Verde = você já possui • Âmbar = oportunidade de estudo
              </p>
            </div>
          </div>

          {overview.top_demanded_skills.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              Cadastre vagas para visualizar o radar de tecnologias.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={overview.top_demanded_skills.slice(0, 8)}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="skill"
                    width={100}
                    stroke="#cbd5e1"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "0.75rem",
                      color: "#f8fafc",
                    }}
                  />
                  <Bar dataKey="demand_count" name="Aparições" radius={[0, 6, 6, 0]}>
                    {overview.top_demanded_skills.slice(0, 8).map((entry) => (
                      <Cell
                        key={entry.skill}
                        fill={entry.has_skill ? "#10b981" : "#f59e0b"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Priority Gaps */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-semibold text-white">
            Gaps Prioritários para Estudar ou Destacar
          </h2>
        </div>

        {overview.top_missing_skills.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Nenhum gap pendente nas vagas cadastradas!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {overview.top_missing_skills.map((gap) => (
              <div
                key={gap.skill}
                className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-amber-200">
                    {gap.skill}
                  </p>
                  <p className="text-[11px] text-slate-400">{gap.category}</p>
                </div>
                <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">
                  {gap.demand_count}x
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
