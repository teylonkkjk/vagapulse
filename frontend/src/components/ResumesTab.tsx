"use client";

import { useState } from "react";
import { CheckCircle2, FileText, Trash2, UploadCloud } from "lucide-react";
import { api } from "@/lib/api";
import { Resume } from "@/lib/types";

interface ResumesTabProps {
  resumes: Resume[];
  onRefresh: () => Promise<void>;
}

export function ResumesTab({ resumes, onRefresh }: ResumesTabProps) {
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Selecione um arquivo PDF antes de enviar.");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const created = await api.uploadResumePdf(selectedFile, title || undefined, true);
      setSelectedFile(null);
      setTitle("");
      setSuccessMsg(
        `Currículo "${created.title}" processado (${created.extracted_skills.length} skills extraídas) e ativado!`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar PDF.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveText = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const created = await api.createResumeText(
        title || "Meu Currículo",
        rawText,
        true
      );
      setTitle("");
      setRawText("");
      setSuccessMsg(
        `Currículo "${created.title}" analisado (${created.extracted_skills.length} skills extraídas) e ativado!`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar currículo.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivate = async (id: number) => {
    await api.activateResume(id);
    await onRefresh();
  };

  const handleDelete = async (id: number) => {
    await api.deleteResume(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Currículos & Skills</h1>
        <p className="text-sm text-slate-400">
          Envie seu currículo em PDF (ou cole o texto). O backend extrai
          automaticamente suas tecnologias e recalcula o match de todas as vagas.
        </p>
      </div>

      {/* Upload / Text Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("pdf");
              setError(null);
            }}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              mode === "pdf"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Upload de PDF
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("text");
              setError(null);
            }}
            className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              mode === "text"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Colar Texto
          </button>
        </div>

        {mode === "pdf" ? (
          <form onSubmit={handleUploadPdf} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Título opcional do currículo
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Currículo Full-Stack Python 2026"
                className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-8 cursor-pointer hover:border-indigo-500/60 transition">
              <UploadCloud className="h-8 w-8 text-indigo-400 mb-2" />
              <span className="text-sm font-medium text-slate-200">
                {selectedFile
                  ? `Arquivo selecionado: ${selectedFile.name}`
                  : "Clique para escolher um arquivo PDF (máx. 5 MB)"}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                PDFs com texto selecionável são extraídos via pypdf no backend
              </span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? "Processando PDF..." : "Enviar e Ativar Currículo"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveText} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Título *
              </label>
              <input
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: CV Backend Python"
                className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Conteúdo do Currículo * (mín. 20 caracteres)
              </label>
              <textarea
                required
                minLength={20}
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Cole aqui o resumo, experiências e stack do seu currículo..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? "Analisando skills..." : "Salvar e Ativar Currículo"}
            </button>
          </form>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
            {successMsg}
          </div>
        )}
      </div>

      {/* Resumes List */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-white">
          Currículos Salvos ({resumes.length})
        </h2>

        {resumes.map((resume) => (
          <div
            key={resume.id}
            className={`rounded-2xl border p-5 space-y-4 ${
              resume.is_active
                ? "border-emerald-500/40 bg-slate-900/90"
                : "border-slate-800 bg-slate-900/60"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-slate-800 p-2.5">
                  <FileText className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white">{resume.title}</h3>
                    {resume.is_active && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Ativo
                      </span>
                    )}
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                      {resume.seniority_hint}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {resume.filename || "Texto colado"} •{" "}
                    {resume.extracted_skills.length} skills identificadas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!resume.is_active && (
                  <button
                    type="button"
                    onClick={() => handleActivate(resume.id)}
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
                  >
                    Definir como Ativo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(resume.id)}
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-rose-400 hover:border-rose-500/40"
                  title="Excluir currículo"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(resume.skills_by_category).map(([cat, list]) => (
                <div
                  key={cat}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    {cat}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
