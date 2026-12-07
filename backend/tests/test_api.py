def _build_minimal_pdf(text: str) -> bytes:
    """Gera um PDF 1.4 válido em memória contendo uma página com o texto informado."""
    safe = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    stream = f"BT /F1 12 Tf 72 720 Td ({safe}) Tj ET".encode("latin-1", errors="ignore")

    objects = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
        f"4 0 obj << /Length {len(stream)} >> stream\n".encode("ascii") + stream + b"\nendstream endobj\n",
        b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode("ascii"))
    for offset in offsets[1:]:
        pdf.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer << /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return bytes(pdf)


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database"]["status"] == "ok"


def test_demo_login_and_analytics_overview(client):
    demo_res = client.post("/api/auth/demo")
    assert demo_res.status_code == 200
    token = demo_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    jobs_res = client.get("/api/jobs", headers=headers)
    assert jobs_res.status_code == 200
    assert len(jobs_res.json()) >= 8

    overview_res = client.get("/api/analytics/overview", headers=headers)
    assert overview_res.status_code == 200
    overview = overview_res.json()
    assert overview["total_jobs"] >= 8
    assert overview["avg_match_score"] > 0
    assert len(overview["top_demanded_skills"]) > 0


def test_full_user_flow_register_pdf_upload_job_crud_and_recalculate(client):
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Dev Teste",
            "email": "dev.teste@example.com",
            "password": "password123",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Cria vaga antes de subir currículo -> score inicial 0
    job_res = client.post(
        "/api/jobs",
        headers=headers,
        json={
            "company": "TechCorp",
            "role": "Backend Python Engineer",
            "location": "Remoto",
            "work_mode": "remote",
            "description": "Requisitos obrigatórios: Python, FastAPI, PostgreSQL, Docker e Redis.",
            "status": "saved",
        },
    )
    assert job_res.status_code == 201
    job = job_res.json()
    assert job["match_score"] == 0
    assert "Python" in job["required_skills"]

    # 2. Faz upload de currículo em PDF real -> deve extrair skills e recalcular o match da vaga
    pdf_bytes = _build_minimal_pdf(
        "Desenvolvedor Backend Python com FastAPI, PostgreSQL, Docker, Redis e Pytest."
    )
    upload_res = client.post(
        "/api/resumes/upload",
        headers=headers,
        files={"file": ("cv-backend.pdf", pdf_bytes, "application/pdf")},
        data={"title": "CV Backend Python", "activate": "true"},
    )
    assert upload_res.status_code == 201
    resume = upload_res.json()
    assert "Python" in resume["extracted_skills"]
    assert "FastAPI" in resume["extracted_skills"]
    assert resume["is_active"] is True

    # 3. Confere se o recálculo automático atualizou o score da vaga
    jobs_after = client.get("/api/jobs", headers=headers).json()
    updated_job = next(item for item in jobs_after if item["id"] == job["id"])
    assert updated_job["match_score"] >= 75
    assert "Docker" in updated_job["matched_skills"]

    # 4. Move status no Kanban
    patch_res = client.patch(
        f"/api/jobs/{job['id']}/status",
        headers=headers,
        json={"status": "interview"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "interview"
    assert patch_res.json()["applied_at"] is not None

    # 5. Análise rápida sem salvar
    analyze_res = client.post(
        "/api/jobs/analyze",
        headers=headers,
        json={
            "description": "Vaga Python com FastAPI, Kubernetes, AWS e Terraform."
        },
    )
    assert analyze_res.status_code == 200
    analysis = analyze_res.json()
    assert "Python" in analysis["matched_skills"]
    assert "Kubernetes" in analysis["missing_skills"]

    # 6. Remove vaga
    del_res = client.delete(f"/api/jobs/{job['id']}", headers=headers)
    assert del_res.status_code == 204
