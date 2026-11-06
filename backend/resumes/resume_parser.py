import re


SKILLS_DATABASE = [
    "python",
    "java",
    "javascript",
    "typescript",
    "c",
    "c++",
    "c#",
    "php",
    "ruby",
    "go",
    "rust",
    "kotlin",
    "swift",

    "django",
    "flask",
    "fastapi",
    "react",
    "angular",
    "vue",
    "node.js",
    "nodejs",
    "express",

    "html",
    "css",
    "bootstrap",
    "tailwind",
    "tailwind css",

    "mongodb",
    "mysql",
    "postgresql",
    "sqlite",
    "oracle",

    "git",
    "github",
    "docker",
    "kubernetes",
    "aws",
    "azure",

    "machine learning",
    "deep learning",
    "artificial intelligence",
    "nlp",
    "data science",
    "data analytics",
    "computer vision",

    "numpy",
    "pandas",
    "scikit-learn",
    "tensorflow",
    "pytorch",
    "spacy",
]


def extract_email(text):
    """
    Extract the first email address.
    """

    pattern = (
        r"[a-zA-Z0-9._%+-]+"
        r"@"
        r"[a-zA-Z0-9.-]+"
        r"\."
        r"[a-zA-Z]{2,}"
    )

    match = re.search(pattern, text)

    return match.group(0) if match else None


def extract_phone(text):
    """
    Extract an Indian/international style phone number.
    """

    pattern = (
        r"(?:\+91[-\s]?)?"
        r"(?:\(?\d{3,5}\)?[-\s]?)?"
        r"\d{6,10}"
    )

    matches = re.findall(pattern, text)

    for phone in matches:
        digits = re.sub(r"\D", "", phone)

        if 10 <= len(digits) <= 13:
            return phone.strip()

    return None


def extract_name(text):
    """
    Estimate the candidate name from the first few lines.
    """

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    for line in lines[:10]:

        if "@" in line:
            continue

        if re.search(r"\d{6,}", line):
            continue

        words = line.split()

        if 2 <= len(words) <= 4:
            if all(
                re.match(
                    r"^[A-Za-z]+$",
                    word
                )
                for word in words
            ):
                return " ".join(words)

    return None


def extract_skills(text):
    """
    Extract known skills from resume text.
    """

    text_lower = text.lower()

    found_skills = []

    for skill in SKILLS_DATABASE:

        pattern = (
            r"(?<!\w)"
            + re.escape(skill)
            + r"(?!\w)"
        )

        if re.search(pattern, text_lower):
            found_skills.append(skill)

    # Remove duplicates while preserving order
    return list(dict.fromkeys(found_skills))


def parse_resume(text):
    """
    Parse important resume information.
    """

    return {
        "name": extract_name(text),
        "email": extract_email(text),
        "phone": extract_phone(text),
        "skills": extract_skills(text),
    }


def calculate_resume_score(text, parsed_data):
    """Estimate resume completeness on a 0-100 scale."""
    normalized_text = text.lower()
    score = 0

    if parsed_data.get("name"):
        score += 10
    if parsed_data.get("email"):
        score += 10
    if parsed_data.get("phone"):
        score += 10

    score += min(len(parsed_data.get("skills", [])), 5) * 4

    sections = (
        (r"\b(experience|employment|work history)\b", 15),
        (r"\b(education|academic|qualification)\b", 10),
        (r"\b(projects?|portfolio)\b", 10),
        (r"\b(summary|objective|profile)\b", 10),
    )

    for pattern, points in sections:
        if re.search(pattern, normalized_text):
            score += points

    if re.search(r"\b\d+\s*(%|years?|months?|users?|clients?)\b", normalized_text):
        score += 5

    return min(score, 100)