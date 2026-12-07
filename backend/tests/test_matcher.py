from app.services.matcher import evaluate_match, extract_skills, infer_seniority


def test_extract_skills_handles_aliases_and_symbols():
    text = (
        "Experiência com Python, FastAPI, Postgres, k8s, Next.js, TypeScript, "
        "C#, .NET e pipelines CI/CD com GitHub Actions."
    )
    skills, by_cat = extract_skills(text)

    assert "Python" in skills
    assert "FastAPI" in skills
    assert "PostgreSQL" in skills
    assert "Kubernetes" in skills
    assert "Next.js" in skills
    assert "TypeScript" in skills
    assert "C#" in skills
    assert ".NET" in skills
    assert "CI/CD" in skills
    assert "Backend" in by_cat
    assert "DevOps & Cloud" in by_cat


def test_evaluate_match_scores_high_when_skills_align():
    resume = "Desenvolvedor Python com API REST, FastAPI, PostgreSQL, Redis, Docker, React e TypeScript."
    job = "Buscamos dev com Python, FastAPI, PostgreSQL, Docker e TypeScript para API REST."

    result = evaluate_match(resume, None, job)

    assert result.match_score >= 75
    assert "Python" in result.matched_skills
    assert "FastAPI" in result.matched_skills
    assert result.missing_skills == []


def test_evaluate_match_identifies_missing_skills_and_suggestions():
    resume = "Desenvolvedor Frontend com React, TypeScript e Tailwind CSS."
    job = "Vaga Full-Stack exigindo React, TypeScript, Python, FastAPI, Docker e Kubernetes."

    result = evaluate_match(resume, None, job)

    assert "React" in result.matched_skills
    assert "Python" in result.missing_skills
    assert "Docker" in result.missing_skills
    assert 10 <= result.match_score < 70
    assert len(result.suggestions) >= 1


def test_infer_seniority():
    assert infer_seniority("Engenheiro de Software Sênior em Python") == "Sênior / Especialista"
    assert infer_seniority("Desenvolvedor Júnior React") == "Júnior / Início de Carreira"
    assert infer_seniority("Desenvolvedor Full-Stack Python") == "Pleno / Mid-level"
