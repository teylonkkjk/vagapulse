# VagaPulse — Job Tracker & Analisador de Currículo vs. Vagas

Plataforma Full-Stack para gerenciar candidaturas em um quadro Kanban, extrair habilidades técnicas de currículos em PDF e calcular automaticamente o **Match Score** e os **gaps de tecnologia** em relação a cada vaga.

> Projeto desenvolvido com foco em arquitetura limpa, processamento assíncrono em filas e infraestrutura conteinerizada pronta para produção.

---

## Principais Funcionalidades

- **Conta Demo em 1 Clique:** popula automaticamente um perfil realista com currículo ativo e 8 vagas distribuídas em todas as etapas do funil (`Salva`, `Aplicada`, `Entrevista`, `Oferta`, `Rejeitada`).
- **Parser de Currículo PDF & Texto:** extração de texto via `pypdf` e detecção automática de **90+ tecnologias** por categoria (`Backend`, `Frontend`, `Banco de Dados`, `DevOps & Cloud`, `Dados & IA`, `Mobile`, `Testes & Qualidade`, `Arquitetura & Práticas`) + inferência de senioridade.
- **Engine de Matching (`75% Skills + 25% TF-IDF`):**
  - Identifica skills exigidas pela vaga, compatíveis e faltantes (*gaps*);
  - Calcula similaridade lexical com TF-IDF cosseno em Python puro;
  - Gera recomendações práticas para adaptar o currículo;
  - Recalcula automaticamente todas as vagas via **Celery** quando um novo currículo é ativado.
- **Quadro Kanban + Visão em Tabela:** drag-and-drop entre estágios, filtros por modalidade/busca e painel detalhado de cada vaga.
- **Dashboard Analítico (`Recharts`):** KPIs de funil, taxa de entrevista e radar comparativo de skills mais pedidas pelo mercado vs. skills que você já domina.
- **Analisador Rápido:** cole a descrição de qualquer vaga para simular o score antes de salvar.

---

## Arquitetura

```mermaid
flowchart LR
    User["Navegador"] --> Web["Next.js 15 + TypeScript<br/>(frontend :3000)"]
    Web -->|REST + JWT| API["FastAPI + SQLAlchemy 2.0<br/>(backend :8000)"]
    API --> DB[("PostgreSQL 16<br/>(ou SQLite local)")]
    API -->|Enfileira recálculos| Redis[("Redis 7")]
    Redis --> Worker["Celery Worker"]
    Worker --> DB
```

### Stack & Decisões Técnicas

| Camada | Tecnologias | Por quê |
| --- | --- | --- |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic | Tipagem forte, validação automática, OpenAPI/Swagger nativo (`/docs`) e migrations versionadas. |
| **Filas / Background** | Celery + Redis (com fallback `CELERY_ALWAYS_EAGER` local) | Desacopla recálculos de match em lote sem bloquear requisições HTTP, mantendo execução simples fora do Docker. |
| **Segurança** | `bcrypt` + `PyJWT` (Bearer JWT) | Hash seguro de senhas e autenticação stateless. |
| **Banco de Dados** | PostgreSQL 16 (Docker) / SQLite (dev local) | Compatibilidade transparente via SQLAlchemy 2.0. |
| **Frontend** | Next.js 15 (App Router, `standalone`), React 19, TypeScript, Tailwind CSS, Recharts | UI responsiva, tipada ponta a ponta e build otimizado para container. |
| **Infra & CI** | Docker, Docker Compose, GitHub Actions | Orquestração de 5 serviços (`postgres`, `redis`, `api`, `worker`, `web`) + pipeline automático de testes e build. |

---

## Como Rodar

### Opção 1 — Com Docker Compose (Stack Completa)

Requer **Docker Desktop** instalado:

```bash
cp .env.example .env
docker compose up --build
```

Serviços disponíveis:
- **Frontend:** http://localhost:3000
- **API & Swagger Docs:** http://localhost:8000/docs
- **Healthcheck:** http://localhost:8000/health

---

### Opção 2 — Localmente sem Docker (Python + Node.js)

Por padrão, quando `DATABASE_URL` e `REDIS_URL` não são definidos, o backend usa **SQLite** local e **Celery em modo eager**, permitindo rodar tudo imediatamente sem dependências externas.

**1. Backend (Terminal 1):**

```powershell
cd backend
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**2. Frontend (Terminal 2):**

```powershell
cd frontend
npm run dev
```

Acesse **http://localhost:3000** e clique em **"Explorar com Conta Demo (1 clique)"**.

---

## Testes e Qualidade

**Backend (`pytest`):**

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

**Frontend (`next build` + TypeScript check):**

```powershell
cd frontend
npm run build
```

---

## Estrutura do Projeto

```text
vagapulse/
├── .github/workflows/ci.yml
├── docker-compose.yml
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── routers/        # auth, resumes, jobs, analytics
│   │   ├── services/       # matcher, pdf_parser, skills_catalog, seed
│   │   ├── celery_app.py
│   │   ├── tasks.py
│   │   └── main.py
│   ├── tests/
│   └── Dockerfile
└── frontend/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   └── lib/
    └── Dockerfile
```
