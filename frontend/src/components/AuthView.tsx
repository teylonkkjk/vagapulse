"use client";

import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  FileSearch,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { api, setStoredToken } from "@/lib/api";

interface AuthViewProps {
  onSuccess: () => void;
}

export function AuthView({ onSuccess }: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoLogin = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await api.loginDemo();
      setStoredToken(res.access_token);
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível conectar à API. Verifique se o backend está rodando."
      );
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await api.login(email, password)
          : await api.register(name, email, password);
      setStoredToken(res.access_token);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Hero / Features */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Full-Stack Python • FastAPI • Celery • Next.js • Docker
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-white">
            Vaga<span className="text-indigo-400">Pulse</span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
            Organize suas candidaturas em um funil Kanban inteligente, extraia skills
            do seu currículo em PDF e descubra exatamente o percentual de{" "}
            <span className="text-emerald-400 font-medium">match técnico</span> com
            cada vaga.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            {[
              {
                icon: FileSearch,
                title: "Parser de Currículo PDF",
                desc: "Extrai 90+ tecnologias e senioridade automaticamente.",
              },
              {
                icon: CheckCircle2,
                title: "Score de Aderência + Gaps",
                desc: "Combina cobertura de skills e similaridade TF-IDF.",
              },
              {
                icon: Layers,
                title: "Kanban de Candidaturas",
                desc: "Arraste vagas entre Salva, Aplicada, Entrevista e Oferta.",
              },
              {
                icon: TrendingUp,
                title: "Radar de Demanda",
                desc: "Veja quais tecnologias mais faltam nas vagas do seu alvo.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-sm"
              >
                <item.icon className="h-5 w-5 text-indigo-400 mb-2" />
                <h3 className="font-semibold text-sm text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Auth Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">Acesse seu painel</h2>
                <p className="text-xs text-slate-400">
                  Teste instantaneamente ou crie sua conta
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="w-full mb-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 hover:opacity-95 transition disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {demoLoading
                ? "Preparando ambiente demo..."
                : "Explorar com Conta Demo (1 clique)"}
            </button>

            <div className="relative flex items-center justify-center mb-5">
              <div className="border-t border-slate-800 w-full" />
              <span className="bg-slate-900 px-3 text-xs text-slate-500 uppercase tracking-wider">
                ou
              </span>
              <div className="border-t border-slate-800 w-full" />
            </div>

            <div className="grid grid-cols-2 rounded-lg bg-slate-950 p-1 mb-4 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`rounded-md py-1.5 text-xs font-medium transition ${
                  mode === "login"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`rounded-md py-1.5 text-xs font-medium transition ${
                  mode === "register"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Criar Conta
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition disabled:opacity-60"
              >
                {loading
                  ? "Processando..."
                  : mode === "login"
                  ? "Entrar na conta"
                  : "Cadastrar e começar"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
