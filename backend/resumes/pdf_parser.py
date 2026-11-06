import re

from pypdf import PdfReader


def extract_pdf_text(file_path):
    """
    Extract all readable text from a PDF file.
    """

    try:
        reader = PdfReader(file_path)

        text_parts = []

        for page in reader.pages:
            page_text = page.extract_text() or ""

            if page_text.strip():
                text_parts.append(page_text)

        return "\n".join(text_parts).strip()

    except Exception as error:
        raise ValueError(
            f"Unable to extract text from PDF: {str(error)}"
        )


def normalize_text(text):
    """
    Clean extra spaces and blank lines.
    """

    if not text:
        return ""

    text = text.replace("\r", "\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)

    return text.strip()