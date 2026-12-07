import io
import re
from pypdf import PdfReader


def clean_extracted_text(text: str) -> str:
    text = text.replace("\x00", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    if not pdf_bytes:
        raise ValueError("O arquivo PDF está vazio.")

    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
    except Exception as exc:
        raise ValueError("Não foi possível ler o arquivo PDF enviado.") from exc

    pages_text: list[str] = []
    for page in reader.pages:
        page_text = page.extract_text() or ""
        if page_text.strip():
            pages_text.append(page_text)

    combined = clean_extracted_text("\n".join(pages_text))
    if len(combined) < 20:
        raise ValueError(
            "O PDF não contém texto extraível suficiente (pode ser uma imagem escaneada). "
            "Tente enviar um PDF com texto selecionável ou cole o texto do currículo."
        )
    return combined
