from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import JobApplication, Resume, User
from app.security import hash_password
from app.services.matcher import evaluate_match, extract_skills, infer_seniority

DEMO_EMAIL = "demo@vagapulse.dev"
DEMO_PASSWORD = "demo1234"

DEMO_RESUME_TEXT = """
Teylon Oliveira — Desenvolvedor Full-Stack Pleno
Stack principal: Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL, Redis, Celery, Docker, TypeScript, React, Next.js, Tailwind CSS.

Experiência:
- Desenvolvimento de APIs REST escaláveis em Python com FastAPI, Pydantic e autenticação OAuth2 / JWT.
- Modelagem relacional em PostgreSQL, migrations com Alembic e filas assíncronas usando Celery e Redis.
- Construção de interfaces modernas em React, Next.js e TypeScript com Tailwind CSS e consumo de APIs REST.
- Conteinerização de serviços com Docker e Docker Compose, pipelines de CI/CD no GitHub Actions e testes automatizados com Pytest.
- Versionamento com Git, boas práticas de Clean Architecture e metodologia ágil Scrum.
""".strip()

DEMO_JOBS = [
    {
        "company": "Nubank",
        "role": "Software Engineer (Python & Cloud)",
        "location": "São Paulo, SP",
        "work_mode": "hybrid",
        "salary_min": 12000,
        "salary_max": 16500,
        "job_url": "https://boards.greenhouse.io/nubank",
        "status": "interview",
        "days_ago": 5,
        "notes": "Entrevista técnica agendada para sexta-feira. Revisar Kafka e system design.",
        "description": (
            "Buscamos pessoa engenheira de software para construir serviços financeiros de alta disponibilidade. "
            "Requisitos: Python, FastAPI ou Flask, PostgreSQL, Redis, Docker, Kubernetes, Kafka, AWS, CI/CD, "
            "testes automatizados com Pytest e boas práticas de System Design e Microserviços."
        ),
    },
    {
        "company": "Mercado Livre",
        "role": "Desenvolvedor(a) Full-Stack Python & React",
        "location": "Remoto (Brasil)",
        "work_mode": "remote",
        "salary_min": 10500,
        "salary_max": 14500,
        "job_url": "https://careers-meli.mercadolibre.com",
        "status": "applied",
        "days_ago": 3,
        "notes": "Candidatura enviada via portal com currículo adaptado.",
        "description": (
            "Atuação no time de logística desenvolvendo APIs REST em Python (FastAPI / Django), "
            "interfaces em React, Next.js e TypeScript, banco PostgreSQL, cache com Redis, "
            "containers Docker, Git e pipelines CI/CD."
        ),
    },
    {
        "company": "Creditas",
        "role": "Backend Engineer Python / Celery",
        "location": "São Paulo, SP",
        "work_mode": "remote",
        "salary_min": 11000,
        "salary_max": 14000,
        "job_url": "https://jobs.lever.co/creditas",
        "status": "offer",
        "days_ago": 11,
        "notes": "Proposta recebida! Avaliando pacote de benefícios.",
        "description": (
            "Procuramos dev backend com sólida vivência em Python, FastAPI, SQLAlchemy, Alembic, "
            "PostgreSQL, processamento assíncrono com Celery e Redis, Docker, Pytest e OAuth2 / JWT."
        ),
    },
    {
        "company": "iFood",
        "role": "Full-Stack Engineer (Next.js + Python)",
        "location": "Osasco / Remoto",
        "work_mode": "remote",
        "salary_min": 11500,
        "salary_max": 15500,
        "job_url": "https://carreiras.ifood.com.br",
        "status": "interview",
        "days_ago": 6,
        "notes": "Case prático entregue; aguardando retorno da etapa de arquitetura.",
        "description": (
            "Desenvolvimento de plataforma interna de analytics em Next.js, React, TypeScript e Tailwind CSS, "
            "integrada a microserviços Python (FastAPI), PostgreSQL, Redis, AWS, Terraform e testes com Playwright e Pytest."
        ),
    },
    {
        "company": "Loft",
        "role": "Engenheiro de Software Full-Stack",
        "location": "São Paulo, SP",
        "work_mode": "hybrid",
        "salary_min": 9500,
        "salary_max": 13000,
        "job_url": "https://loft.com.br/carreiras",
        "status": "saved",
        "days_ago": 1,
        "notes": "Boa vaga, precisa estudar um pouco de GraphQL e Kubernetes antes de aplicar.",
        "description": (
            "Stack: TypeScript, React, Next.js, Node.js ou Python, GraphQL, PostgreSQL, Docker, Kubernetes, "
            "AWS, Jest e CI/CD em ambiente ágil Scrum."
        ),
    },
    {
        "company": "Stone",
        "role": "Python Platform Engineer",
        "location": "Rio de Janeiro / Remoto",
        "work_mode": "remote",
        "salary_min": 10000,
        "salary_max": 13500,
        "job_url": "https://jornada.stone.com.br",
        "status": "applied",
        "days_ago": 4,
        "notes": "Desafio de código concluído com 100% dos testes.",
        "description": (
            "Construção de APIs de pagamento com Python, FastAPI, PostgreSQL, Redis, RabbitMQ, Docker, "
            "Prometheus, Grafana, Linux e testes unitários com Pytest."
        ),
    },
    {
        "company": "Vtex",
        "role": "Frontend / Full-Stack TypeScript Engineer",
        "location": "Remoto",
        "work_mode": "remote",
        "salary_min": 11000,
        "salary_max": 15000,
        "job_url": "https://careers.vtex.com",
        "status": "saved",
        "days_ago": 2,
        "notes": "Foco mais forte em frontend + GraphQL.",
        "description": (
            "Experiência avançada com React, Next.js, TypeScript, GraphQL, Tailwind CSS, Zustand, "
            "Vitest, Playwright, Docker e CI/CD."
        ),
    },
    {
        "company": "Gympass / Wellhub",
        "role": "Backend Software Engineer",
        "location": "São Paulo, SP",
        "work_mode": "hybrid",
        "salary_min": 12500,
        "salary_max": 16000,
        "job_url": "https://wellhub.com/careers",
        "status": "rejected",
        "days_ago": 14,
        "notes": "Feedback: exigiam experiência prévia em produção com Go e Kubernetes.",
        "description": (
            "Atuação em serviços distribuídos de alto tráfego utilizando Go, Python, PostgreSQL, Kafka, "
            "Kubernetes, AWS, Terraform e Microserviços."
        ),
    },
]


def ensure_demo_user(db: Session) -> User:
    existing = db.scalar(select(User).where(User.email == DEMO_EMAIL))
    if existing:
        return existing

    user = User(
        name="Teylon Demo",
        email=DEMO_EMAIL,
        password_hash=hash_password(DEMO_PASSWORD),
        is_demo=True,
    )
    db.add(user)
    db.flush()

    skills, by_category = extract_skills(DEMO_RESUME_TEXT)
    resume = Resume(
        user_id=user.id,
        title="Currículo Full-Stack Python + Next.js",
        filename="curriculo-fullstack-demo.pdf",
        raw_text=DEMO_RESUME_TEXT,
        extracted_skills=skills,
        skills_by_category=by_category,
        seniority_hint=infer_seniority(DEMO_RESUME_TEXT),
        status="completed",
        is_active=True,
    )
    db.add(resume)
    db.flush()

    now = datetime.now(timezone.utc)
    for item in DEMO_JOBS:
        evaluation = evaluate_match(resume.raw_text, resume.extracted_skills, item["description"])
        applied_at = (
            now - timedelta(days=item["days_ago"])
            if item["status"] in ("applied", "interview", "offer", "rejected")
            else None
        )
        job = JobApplication(
            user_id=user.id,
            company=item["company"],
            role=item["role"],
            location=item["location"],
            work_mode=item["work_mode"],
            salary_min=item["salary_min"],
            salary_max=item["salary_max"],
            job_url=item["job_url"],
            description=item["description"],
            status=item["status"],
            notes=item["notes"],
            required_skills=evaluation.required_skills,
            matched_skills=evaluation.matched_skills,
            missing_skills=evaluation.missing_skills,
            match_score=evaluation.match_score,
            suggestions=evaluation.suggestions,
            applied_at=applied_at,
        )
        db.add(job)

    db.commit()
    db.refresh(user)
    return user
