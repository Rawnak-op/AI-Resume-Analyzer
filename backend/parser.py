import fitz


def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract concatenated text from a PDF file path."""
    with fitz.open(pdf_path) as doc:
        return "\n".join(page.get_text() for page in doc) + "\n"


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract concatenated text directly from in-memory PDF bytes."""
    with fitz.open(stream=pdf_bytes, filetype="pdf") as doc:
        return "\n".join(page.get_text() for page in doc) + "\n"
