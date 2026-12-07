"use client";

import {
  BarChart3,
  Briefcase,
  ExternalLink,
  FileText,
  Kanban,
  LogOut,
  Sparkles,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { Resume, User } from "@/lib/types";

export type DashboardTab = "analytics" | "kanban" | "resumes" | "analyzer";

interface SidebarProps {
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  user: User;
  activeResume: Resume | null;
  onLogout: () => void;
}

const NAV_ITEMS: { id: DashboardTab; label: string; icon: typeof BarChart3 }[] = [
  { id: "analytics", label: "Visão Geral", icon: BarChart3 },
  { id: "kanban", label: "Candidaturas", icon: Kanban },
  { id: "resumes", label: "Currículos", icon: FileText },
  { id: "analyzer", label: "Analisador Rápido", icon: Sparkles },
];

export function Sidebar({
  activeTab,
  onChangeTab,
  user,
  activeResume,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/70 flex flex-col justify-between">
      <div className="p-4 lg:p-5 space-y-6">
        <div className="flex items-center justify-between lg:justify-start gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">
                Vaga<span className="text-indigo-400">Pulse</span>
              </span>
              <p className="text-[11px] text-slate-400 leading-none">
                Career Intelligence
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="lg:hidden rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Currículo Ativo
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                activeResume ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
          </div>
          {activeResume ? (
            <>
              <p className="text-xs font-medium text-slate-200 line-clamp-2">
                {activeResume.title}
              </p>
              <p className="text-[11px] text-slate-400">
                {activeResume.extracted_skills.length} skills detectadas •{" "}
                {activeResume.seniority_hint}
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onChangeTab("resumes")}
              className="text-xs text-amber-300 hover:underline text-left"
            >
              Nenhum currículo ativo. Clique para enviar PDF →
            </button>
          )}
        </div>
      </div>

      <div className="hidden lg:block p-5 border-t border-slate-800 space-y-3">
        <a
          href={`${API_BASE_URL}/docs`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 hover:border-indigo-500/40 hover:text-white transition"
        >
          <span>Swagger API Docs</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </a>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-rose-300 hover:border-rose-500/40 transition"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
