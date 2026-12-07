from dataclasses import dataclass


@dataclass(frozen=True)
class SkillDefinition:
    name: str
    category: str
    aliases: tuple[str, ...]


SKILLS_CATALOG: tuple[SkillDefinition, ...] = (
    # Backend
    SkillDefinition("Python", "Backend", ("python", "python3", "py")),
    SkillDefinition("FastAPI", "Backend", ("fastapi", "fast api")),
    SkillDefinition("Django", "Backend", ("django", "drf", "django rest framework")),
    SkillDefinition("Flask", "Backend", ("flask",)),
    SkillDefinition("Node.js", "Backend", ("node.js", "nodejs", "node js")),
    SkillDefinition("Express", "Backend", ("express", "expressjs", "express.js")),
    SkillDefinition("NestJS", "Backend", ("nestjs", "nest.js")),
    SkillDefinition("Go", "Backend", ("golang", "go")),
    SkillDefinition("Java", "Backend", ("java",)),
    SkillDefinition("Spring Boot", "Backend", ("spring boot", "springboot", "spring")),
    SkillDefinition("C#", "Backend", ("c#", "csharp")),
    SkillDefinition(".NET", "Backend", (".net", "dotnet", "asp.net", "aspnet")),
    SkillDefinition("Rust", "Backend", ("rust",)),
    SkillDefinition("Ruby on Rails", "Backend", ("ruby on rails", "rails", "ruby")),
    SkillDefinition("PHP", "Backend", ("php",)),
    SkillDefinition("Laravel", "Backend", ("laravel",)),
    SkillDefinition("GraphQL", "Backend", ("graphql",)),
    SkillDefinition("REST API", "Backend", ("rest api", "restful", "apis rest", "api rest", "rest")),
    SkillDefinition("gRPC", "Backend", ("grpc",)),
    SkillDefinition("Celery", "Backend", ("celery",)),
    SkillDefinition("SQLAlchemy", "Backend", ("sqlalchemy",)),
    SkillDefinition("Pydantic", "Backend", ("pydantic",)),
    SkillDefinition("Prisma", "Backend", ("prisma",)),
    SkillDefinition("WebSockets", "Backend", ("websocket", "websockets", "socket.io")),

    # Frontend
    SkillDefinition("TypeScript", "Frontend", ("typescript", "ts")),
    SkillDefinition("JavaScript", "Frontend", ("javascript", "js", "es6")),
    SkillDefinition("React", "Frontend", ("react", "reactjs", "react.js")),
    SkillDefinition("Next.js", "Frontend", ("next.js", "nextjs", "next js")),
    SkillDefinition("Vue.js", "Frontend", ("vue", "vue.js", "vuejs")),
    SkillDefinition("Nuxt", "Frontend", ("nuxt", "nuxtjs", "nuxt.js")),
    SkillDefinition("Angular", "Frontend", ("angular",)),
    SkillDefinition("Svelte", "Frontend", ("svelte", "sveltekit")),
    SkillDefinition("Tailwind CSS", "Frontend", ("tailwind", "tailwindcss", "tailwind css")),
    SkillDefinition("HTML5", "Frontend", ("html", "html5")),
    SkillDefinition("CSS3", "Frontend", ("css", "css3", "scss", "sass")),
    SkillDefinition("Redux", "Frontend", ("redux", "redux toolkit")),
    SkillDefinition("Zustand", "Frontend", ("zustand",)),
    SkillDefinition("React Query", "Frontend", ("react query", "tanstack query")),
    SkillDefinition("Vite", "Frontend", ("vite",)),

    # Banco de Dados
    SkillDefinition("PostgreSQL", "Banco de Dados", ("postgresql", "postgres", "psql")),
    SkillDefinition("MySQL", "Banco de Dados", ("mysql",)),
    SkillDefinition("SQLite", "Banco de Dados", ("sqlite",)),
    SkillDefinition("MongoDB", "Banco de Dados", ("mongodb", "mongo")),
    SkillDefinition("Redis", "Banco de Dados", ("redis",)),
    SkillDefinition("Elasticsearch", "Banco de Dados", ("elasticsearch", "elastic")),
    SkillDefinition("DynamoDB", "Banco de Dados", ("dynamodb",)),
    SkillDefinition("SQL", "Banco de Dados", ("sql",)),
    SkillDefinition("Alembic", "Banco de Dados", ("alembic",)),
    SkillDefinition("Supabase", "Banco de Dados", ("supabase",)),
    SkillDefinition("Firebase", "Banco de Dados", ("firebase", "firestore")),

    # DevOps & Cloud
    SkillDefinition("Docker", "DevOps & Cloud", ("docker", "dockerfile", "docker compose", "docker-compose")),
    SkillDefinition("Kubernetes", "DevOps & Cloud", ("kubernetes", "k8s")),
    SkillDefinition("AWS", "DevOps & Cloud", ("aws", "amazon web services", "ec2", "s3", "lambda", "ecs")),
    SkillDefinition("GCP", "DevOps & Cloud", ("gcp", "google cloud", "google cloud platform")),
    SkillDefinition("Azure", "DevOps & Cloud", ("azure",)),
    SkillDefinition("Terraform", "DevOps & Cloud", ("terraform", "iac")),
    SkillDefinition("CI/CD", "DevOps & Cloud", ("ci/cd", "cicd", "github actions", "gitlab ci", "jenkins")),
    SkillDefinition("Linux", "DevOps & Cloud", ("linux", "ubuntu", "bash", "shell")),
    SkillDefinition("Nginx", "DevOps & Cloud", ("nginx",)),
    SkillDefinition("Git", "DevOps & Cloud", ("git", "github", "gitlab")),
    SkillDefinition("RabbitMQ", "DevOps & Cloud", ("rabbitmq",)),
    SkillDefinition("Kafka", "DevOps & Cloud", ("kafka", "apache kafka")),
    SkillDefinition("Prometheus", "DevOps & Cloud", ("prometheus", "grafana", "observabilidade")),
    SkillDefinition("Vercel", "DevOps & Cloud", ("vercel",)),

    # Dados & IA
    SkillDefinition("Pandas", "Dados & IA", ("pandas",)),
    SkillDefinition("NumPy", "Dados & IA", ("numpy",)),
    SkillDefinition("Scikit-learn", "Dados & IA", ("scikit-learn", "sklearn")),
    SkillDefinition("PyTorch", "Dados & IA", ("pytorch",)),
    SkillDefinition("TensorFlow", "Dados & IA", ("tensorflow",)),
    SkillDefinition("LangChain", "Dados & IA", ("langchain",)),
    SkillDefinition("OpenAI API", "Dados & IA", ("openai", "llm", "llms", "rag", "ia generativa")),
    SkillDefinition("Airflow", "Dados & IA", ("airflow", "apache airflow")),
    SkillDefinition("Spark", "Dados & IA", ("spark", "pyspark")),
    SkillDefinition("dbt", "Dados & IA", ("dbt",)),
    SkillDefinition("Power BI", "Dados & IA", ("power bi", "powerbi")),

    # Mobile
    SkillDefinition("React Native", "Mobile", ("react native",)),
    SkillDefinition("Flutter", "Mobile", ("flutter", "dart")),
    SkillDefinition("Swift", "Mobile", ("swift", "swiftui", "ios")),
    SkillDefinition("Kotlin", "Mobile", ("kotlin", "android")),

    # Testes & Qualidade
    SkillDefinition("Pytest", "Testes & Qualidade", ("pytest",)),
    SkillDefinition("Jest", "Testes & Qualidade", ("jest",)),
    SkillDefinition("Vitest", "Testes & Qualidade", ("vitest",)),
    SkillDefinition("Playwright", "Testes & Qualidade", ("playwright",)),
    SkillDefinition("Cypress", "Testes & Qualidade", ("cypress",)),
    SkillDefinition("TDD", "Testes & Qualidade", ("tdd", "testes unitários", "testes automatizados")),

    # Arquitetura & Práticas
    SkillDefinition("Microserviços", "Arquitetura & Práticas", ("microserviços", "microservices", "microsserviços")),
    SkillDefinition("Clean Architecture", "Arquitetura & Práticas", ("clean architecture", "solid", "ddd")),
    SkillDefinition("Scrum", "Arquitetura & Práticas", ("scrum", "kanban", "agile", "metodologias ágeis")),
    SkillDefinition("OAuth2 / JWT", "Arquitetura & Práticas", ("oauth2", "oauth", "jwt")),
    SkillDefinition("System Design", "Arquitetura & Práticas", ("system design", "arquitetura distribuída")),
)

SKILL_CATEGORY_MAP: dict[str, str] = {item.name: item.category for item in SKILLS_CATALOG}
