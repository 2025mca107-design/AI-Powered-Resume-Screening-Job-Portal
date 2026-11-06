"""
AI Matching Services
AI-Powered Resume Screening & Job Portal

This version does NOT require sentence-transformers,
transformers, torch, or native DLL-based AI packages.

It uses:
    - skill matching
    - keyword matching
    - text similarity
    - weighted scoring

This makes the Django backend reliable on Windows systems
where Application Control blocks native Python DLLs.
"""

import re
from typing import List, Dict, Any


# =========================================================
# COMMON SKILLS
# =========================================================

COMMON_SKILLS = [
    "python",
    "java",
    "javascript",
    "typescript",

    "react",
    "react.js",
    "angular",
    "vue",

    "node",
    "node.js",
    "express",

    "django",
    "flask",
    "fastapi",

    "mongodb",
    "mysql",
    "postgresql",
    "sql",

    "html",
    "css",
    "bootstrap",
    "tailwind",

    "git",
    "github",
    "docker",

    "aws",
    "azure",

    "machine learning",
    "deep learning",
    "artificial intelligence",
    "data science",

    "pandas",
    "numpy",
    "tensorflow",
    "pytorch",
    "scikit-learn",

    "rest api",
    "api",

    "php",
    "laravel",

    "wordpress",

    "figma",
    "ui",
    "ux",

    "c",
    "c++",
    "c#",

    "spring",
    "spring boot",

    "kotlin",
    "swift",

    "excel",
    "power bi",
    "tableau",
]


# =========================================================
# TEXT CLEANING
# =========================================================

def clean_text(text: str) -> str:

    if not text:
        return ""

    text = str(text).lower()

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    text = re.sub(
        r"[^a-zA-Z0-9+#.\- ]",
        " ",
        text
    )

    return text.strip()


# =========================================================
# TOKENIZATION
# =========================================================

def tokenize(text: str) -> List[str]:

    text = clean_text(text)

    if not text:
        return []

    return re.findall(
        r"[a-zA-Z0-9+#.]+",
        text
    )


# =========================================================
# SKILL EXTRACTION
# =========================================================

def extract_skills(
    text: str
) -> List[str]:

    text = clean_text(text)

    found = []

    for skill in COMMON_SKILLS:

        skill_clean = clean_text(skill)

        pattern = rf"(?<![a-z0-9.+#-]){re.escape(skill_clean)}(?![a-z0-9.+#-])"

        if re.search(pattern, text):
            found.append(skill)

    return sorted(
        list(set(found))
    )


# =========================================================
# WORD FREQUENCY
# =========================================================

def word_set(
    text: str
) -> set:

    tokens = tokenize(text)

    # Ignore very common English words
    stop_words = {
        "the",
        "and",
        "for",
        "with",
        "from",
        "this",
        "that",
        "have",
        "has",
        "are",
        "was",
        "were",
        "you",
        "your",
        "our",
        "their",
        "will",
        "job",
        "work",
        "working",
        "years",
        "year",
        "experience",
        "required",
        "requirements",
    }

    return {
        token
        for token in tokens
        if token not in stop_words
        and len(token) > 2
    }


# =========================================================
# TEXT SIMILARITY
# =========================================================

def calculate_text_similarity(
    resume_text: str,
    job_text: str
) -> float:

    resume_words = word_set(
        resume_text
    )

    job_words = word_set(
        job_text
    )

    if not resume_words or not job_words:
        return 0.0

    common_words = resume_words.intersection(
        job_words
    )

    # Jaccard similarity
    union_words = resume_words.union(
        job_words
    )

    if not union_words:
        return 0.0

    score = (
        len(common_words)
        /
        len(union_words)
    ) * 100

    return round(
        score,
        2
    )


# =========================================================
# KEYWORD MATCH
# =========================================================

def calculate_keyword_match(
    resume_text: str,
    job_text: str
) -> Dict[str, Any]:

    resume_skills = set(
        extract_skills(
            resume_text
        )
    )

    job_skills = set(
        extract_skills(
            job_text
        )
    )

    # If job description has no recognized skills
    if not job_skills:

        return {
            "score": 0,
            "matched_skills": [],
            "missing_skills": [],
            "resume_skills": sorted(
                list(resume_skills)
            ),
            "job_skills": [],
        }

    matched_skills = sorted(
        list(
            resume_skills.intersection(
                job_skills
            )
        )
    )

    missing_skills = sorted(
        list(
            job_skills.difference(
                resume_skills
            )
        )
    )

    score = (
        len(matched_skills)
        /
        len(job_skills)
    ) * 100

    return {
        "score": round(
            score,
            2
        ),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "resume_skills": sorted(
            list(resume_skills)
        ),
        "job_skills": sorted(
            list(job_skills)
        ),
    }


# =========================================================
# SKILL SCORE
# =========================================================

def calculate_skill_score(
    resume_text: str,
    job_text: str
) -> float:

    result = calculate_keyword_match(
        resume_text,
        job_text
    )

    return result["score"]


# =========================================================
# FINAL MATCH SCORE
# =========================================================

def calculate_match_score(
    resume_text: str,
    job_text: str
) -> Dict[str, Any]:

    resume_text = clean_text(
        resume_text
    )

    job_text = clean_text(
        job_text
    )

    keyword_result = calculate_keyword_match(
        resume_text,
        job_text
    )

    keyword_score = keyword_result[
        "score"
    ]

    text_similarity = calculate_text_similarity(
        resume_text,
        job_text
    )

    # -----------------------------------------------------
    # Weighted score
    #
    # 70% skill/keyword match
    # 30% text similarity
    # -----------------------------------------------------

    if keyword_result["job_skills"]:

        final_score = (
            keyword_score * 0.70
            +
            text_similarity * 0.30
        )

    else:

        final_score = text_similarity

    final_score = round(
        max(
            0,
            min(
                100,
                final_score
            )
        ),
        2
    )

    return {
        "match_score": final_score,

        "semantic_score": text_similarity,

        "text_similarity": text_similarity,

        "keyword_score": keyword_score,

        "skill_score": keyword_score,

        "matched_skills": keyword_result[
            "matched_skills"
        ],

        "missing_skills": keyword_result[
            "missing_skills"
        ],

        "resume_skills": keyword_result[
            "resume_skills"
        ],

        "job_skills": keyword_result[
            "job_skills"
        ],
    }


# =========================================================
# COMPATIBILITY FUNCTION
# =========================================================

def get_match_score(
    resume_text: str,
    job_text: str
) -> float:

    result = calculate_match_score(
        resume_text,
        job_text
    )

    return result[
        "match_score"
    ]


# =========================================================
# RESUME → JOB MATCH
# =========================================================

def match_resume_to_job(
    resume_text: str,
    job_text: str
) -> Dict[str, Any]:

    return calculate_match_score(
        resume_text,
        job_text
    )


# =========================================================
# AI SCREENING RESULT
# =========================================================

def generate_screening_result(
    resume_text: str,
    job_text: str
) -> Dict[str, Any]:

    result = calculate_match_score(
        resume_text,
        job_text
    )

    score = result[
        "match_score"
    ]

    if score >= 80:

        recommendation = "Highly Suitable"

    elif score >= 60:

        recommendation = "Suitable"

    elif score >= 40:

        recommendation = "Partially Suitable"

    else:

        recommendation = "Low Match"

    result[
        "recommendation"
    ] = recommendation

    return result


def recommend_jobs(resume_id, user_id, limit=10):
    """Rank active jobs against a resume owned by the requesting user."""
    from recruiters.database import jobs_collection
    from resumes.database import resumes_collection

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return [], "Resume not found."

    resume_text = " ".join(
        [
            str(resume.get("raw_text", "")),
            " ".join(str(skill) for skill in resume.get("skills", [])),
        ]
    )

    jobs = jobs_collection.find({"status": "active"})
    recommendations = []

    for job in jobs:
        job_text = " ".join(
            [
                str(job.get("title", "")),
                str(job.get("description", "")),
                " ".join(
                    str(skill)
                    for skill in job.get("required_skills", [])
                ),
            ]
        )
        match = calculate_match_score(resume_text, job_text)
        recommendations.append(
            {
                "job_id": job.get("job_id"),
                "title": job.get("title", ""),
                "company_name": job.get("company_name", ""),
                "location": job.get("location", ""),
                "required_skills": job.get("required_skills", []),
                **match,
            }
        )

    recommendations.sort(
        key=lambda item: item["match_score"],
        reverse=True,
    )
    return recommendations[:limit], None


def recommend_candidates(job_id, limit=20):
    """Rank processed resumes against a job description."""
    from recruiters.database import jobs_collection
    from resumes.database import resumes_collection

    job = jobs_collection.find_one({"job_id": job_id})

    if not job:
        return [], "Job not found."

    job_text = " ".join(
        [
            str(job.get("title", "")),
            str(job.get("description", "")),
            " ".join(
                str(skill)
                for skill in job.get("required_skills", [])
            ),
        ]
    )

    resumes = resumes_collection.find(
        {
            "$or": [
                {"processing_status": "completed"},
                {"skills": {"$exists": True, "$ne": []}},
            ]
        }
    )
    recommendations = []

    for resume in resumes:
        resume_text = " ".join(
            [
                str(resume.get("raw_text", "")),
                " ".join(
                    str(skill)
                    for skill in resume.get("skills", [])
                ),
            ]
        )
        match = calculate_match_score(resume_text, job_text)
        recommendations.append(
            {
                "resume_id": resume.get("resume_id"),
                "user_id": resume.get("user_id"),
                "title": resume.get("title", ""),
                "skills": resume.get("skills", []),
                **match,
            }
        )

    recommendations.sort(
        key=lambda item: item["match_score"],
        reverse=True,
    )
    return recommendations[:limit], None