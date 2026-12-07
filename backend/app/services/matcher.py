from collections import Counter, defaultdict
from dataclasses import dataclass
import math
import re
import unicodedata

from app.services.skills_catalog import SKILL_CATEGORY_MAP, SKILLS_CATALOG

STOPWORDS = {
    "a", "as", "o", "os", "um", "uma", "uns", "umas", "de", "da", "do", "das", "dos",
    "em", "no", "na", "nos", "nas", "por", "para", "com", "sem", "sob", "sobre",
    "e", "ou", "mas", "que", "se", "como", "mais", "menos", "muito", "muita",
    "ser", "estar", "ter", "fazer", "ir", "vir", "pode", "devemos", "vaga", "empresa",
    "trabalho", "experiência", "experiencia", "anos", "conhecimento", "conhecimentos",
    "desejável", "desejavel", "diferencial", "requisitos", "responsabilidades", "benefícios",
    "beneficios", "atuação", "atuacao", "time", "equipe", "projeto", "projetos",
    "the", "and", "for", "with", "you", "your", "our", "are", "will", "have", "from",
    "this", "that", "into", "about", "work", "team", "role", "job", "experience",
    "years", "skills", "required", "preferred", "plus", "using", "build", "building",
}


def _compile_alias_pattern(alias: str) -> re.Pattern[str]:
    escaped = re.escape(alias.lower())
    # Suporte seguro para tokens com símbolos como C#, C++, .NET, Node.js, CI/CD
    return re.compile(rf"(?<![a-z0-9_]){escaped}(?![a-z0-9_])", re.IGNORECASE)


_COMPILED_PATTERNS: list[tuple[str, str, tuple[re.Pattern[str], ...]]] = [
    (
        skill.name,
        skill.category,
        tuple(_compile_alias_pattern(alias) for alias in skill.aliases),
    )
    for skill in SKILLS_CATALOG
]


def extract_skills(text: str) -> tuple[list[str], dict[str, list[str]]]:
    if not text:
        return [], {}

    found_skills: list[str] = []
    by_category: dict[str, list[str]] = defaultdict(list)

    for skill_name, category, patterns in _COMPILED_PATTERNS:
        if any(pattern.search(text) for pattern in patterns):
            found_skills.append(skill_name)
            by_category[category].append(skill_name)

    return found_skills, dict(by_category)


def infer_seniority(text: str) -> str:
    lowered = text.lower()
    if any(term in lowered for term in ("staff", "principal", "tech lead", "arquitetura", "sênior", "senior", "sr.")):
        return "Sênior / Especialista"
    if any(term in lowered for term in ("júnior", "junior", "jr.", "estágio", "estagiário", "trainee")):
        return "Júnior / Início de Carreira"
    return "Pleno / Mid-level"


def _normalize_tokens(text: str) -> list[str]:
    normalized = unicodedata.normalize("NFKD", text.lower())
    ascii_text = "".join(ch for ch in normalized if not unicodedata.combining(ch))
    raw_tokens = re.findall(r"[a-z0-9][a-z0-9+#.-]{1,}", ascii_text)
    return [tok for tok in raw_tokens if len(tok) > 1 and tok not in STOPWORDS and not tok.isdigit()]


def compute_tfidf_cosine(text_a: str, text_b: str) -> float:
    tokens_a = _normalize_tokens(text_a)
    tokens_b = _normalize_tokens(text_b)
    if not tokens_a or not tokens_b:
        return 0.0

    tf_a = Counter(tokens_a)
    tf_b = Counter(tokens_b)
    vocab = set(tf_a.keys()) | set(tf_b.keys())

    # IDF suave em corpus de 2 documentos para penalizar termos genéricos presentes nos dois
    vec_a: dict[str, float] = {}
    vec_b: dict[str, float] = {}
    for term in vocab:
        df = (1 if term in tf_a else 0) + (1 if term in tf_b else 0)
        idf = math.log((2 + 1) / (df + 0.5)) + 1.0
        vec_a[term] = (1 + math.log(tf_a[term])) * idf if term in tf_a else 0.0
        vec_b[term] = (1 + math.log(tf_b[term])) * idf if term in tf_b else 0.0

    dot = sum(vec_a[t] * vec_b[t] for t in vocab)
    norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
    norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
    if norm_a == 0 or norm_b == 0:
        return 0.0

    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


@dataclass
class MatchEvaluation:
    match_score: int
    skill_coverage_pct: int
    lexical_similarity_pct: int
    required_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    suggestions: list[str]


def _build_suggestions(
    score: int,
    matched_skills: list[str],
    missing_skills: list[str],
    has_resume: bool,
) -> list[str]:
    if not has_resume:
        return [
            "Envie ou cole seu currículo ativo para calcular o percentual exato de aderência.",
            "Após ativar o currículo, clique em 'Recalcular matches' para atualizar todas as vagas.",
        ]

    suggestions: list[str] = []
    if missing_skills:
        top_missing = ", ".join(missing_skills[:4])
        suggestions.append(
            f"Priorize evidenciar ou estudar os gaps principais desta vaga: {top_missing}."
        )
        categories = {SKILL_CATEGORY_MAP.get(skill, "Geral") for skill in missing_skills}
        if "DevOps & Cloud" in categories:
            suggestions.append(
                "Destaque no topo do currículo experiências com deploy, containers (Docker) ou CI/CD."
            )
        if "Testes & Qualidade" in categories:
            suggestions.append(
                "Mencione cobertura de testes automatizados (unitários/integração) nos seus projetos."
            )
    else:
        suggestions.append(
            "Excelente aderência técnica: você cobre todas as skills identificadas na descrição da vaga."
        )

    if matched_skills:
        top_matched = ", ".join(matched_skills[:4])
        suggestions.append(
            f"Coloque suas conquistas mensuráveis usando {top_matched} já no resumo e nos primeiros projetos."
        )

    if score < 55:
        suggestions.append(
            "Considere adaptar o resumo profissional do currículo com palavras-chave do domínio da vaga antes de enviar."
        )
    elif score >= 80:
        suggestions.append(
            "Match alto! Vale personalizar a carta de apresentação citando resultados diretos nessas tecnologias."
        )

    return suggestions[:4]


def evaluate_match(
    resume_text: str | None,
    resume_skills: list[str] | None,
    job_description: str,
) -> MatchEvaluation:
    required_skills, _ = extract_skills(job_description)

    if not resume_text:
        return MatchEvaluation(
            match_score=0,
            skill_coverage_pct=0,
            lexical_similarity_pct=0,
            required_skills=required_skills,
            matched_skills=[],
            missing_skills=required_skills,
            suggestions=_build_suggestions(0, [], required_skills, has_resume=False),
        )

    candidate_skills = set(resume_skills if resume_skills is not None else extract_skills(resume_text)[0])
    matched_skills = [skill for skill in required_skills if skill in candidate_skills]
    missing_skills = [skill for skill in required_skills if skill not in candidate_skills]

    cosine = compute_tfidf_cosine(resume_text, job_description)
    # Escala calibrada para similaridade TF-IDF entre currículo e anúncio de vaga
    lexical_pct = min(100, round(cosine * 165))

    if required_skills:
        skill_coverage_pct = round((len(matched_skills) / len(required_skills)) * 100)
        final_score = round(0.75 * skill_coverage_pct + 0.25 * lexical_pct)
    else:
        skill_coverage_pct = lexical_pct
        final_score = lexical_pct

    final_score = max(0, min(100, final_score))
    suggestions = _build_suggestions(final_score, matched_skills, missing_skills, has_resume=True)

    return MatchEvaluation(
        match_score=final_score,
        skill_coverage_pct=skill_coverage_pct,
        lexical_similarity_pct=lexical_pct,
        required_skills=required_skills,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        suggestions=suggestions,
    )
