"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Sparkles, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { MatchAnalysisResponse } from "@/lib/types";
import { MatchRing } from "./MatchRing";

interface QuickAnalyzerTabProps {
  onSaveAsJob: (description: string) => void;
}

const SAMPLE_JOB = `Buscamos Desenvolvedor(a) Full-Stack Pleno para atuar em plataforma SaaS B2B.
Requisitos obrigatórios:
- Python com FastAPI e SQLAlchemy
- PostgreSQL, Redis e filas com Celery
- React, Next.js, TypeScript e Tailwind CSS
- Experiência com Docker, Git e CI/CD (GitHub Actions)
- Testes automatizados com Pytest ou Playwright`;

export function QuickAnalyzerTab({ onSaveAsJob }: QuickAnalyzerTabProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.analyzeJob(description);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao analisar descrição.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analisador Rápido</h1>
        <p className="text-sm text-slate-400">
          Cole a descrição de qualquer vaga do LinkedIn ou Gupy para simular o
          Match Score antes mesmo de salvar ou se candidatar.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-white">
              Descrição da Vaga
            </label>
            <button
              type="button"
              onClick={() => setDescription(SAMPLE_JOB)}
              className="text-xs text-indigo-400 hover:underline"
            >
              Preencher exemplo
            </button>
          </div>

          <textarea
            required
            minLength={20}
            rows={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cole aqui os requisitos e responsabilidades da vaga..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Analisando..." : "Calcular Aderência Agora"}
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
          {!result ? (
            <div className="py-16 text-center space-y-2">
              <Sparkles className="h-8 w-8 text-indigo-400 mx-auto opacity-80" />
              <p className="text-sm font-medium text-slate-300">
                O diagnóstico da vaga aparecerá aqui
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Calculamos 75% sobre cobertura de skills técnicas + 25% sobre
                similaridade lexical TF-IDF com seu currículo ativo.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center gap-4">
                  <MatchRing score={result.match_score} size={68} strokeWidth={6} />
                  <div>
                    <p className="text-base font-bold text-white">
                      Score Geral: {result.match_score}%
                    </p>
                    <p className="text-xs text-slate-400">
                      Cobertura de Skills: {result.skill_coverage_pct}% • Contexto
                      TF-IDF: {result.lexical_similarity_pct}%
                    </p>
                    {result.resume_title && (
                      <p className="text-[11px] text-indigo-300 mt-0.5">
                        Comparado com: {result.resume_title}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSaveAsJob(description)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Salvar como Candidatura
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Você já tem ({result.matched_skills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matched_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
                    <XCircle className="h-4 w-4" />
                    Faltam ({result.missing_skills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missing_skills.length > 0 ? (
                      result.missing_skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-300">Nenhum gap!</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-2">
                <p className="text-xs font-semibold text-indigo-300">
                  Recomendações Práticas
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300">
                  {result.suggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
