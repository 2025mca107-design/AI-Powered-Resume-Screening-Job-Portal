from datetime import datetime, timezone
from uuid import uuid4

from resumes.database import resumes_collection

from .database import ai_screening_collection


def normalize_skill(skill):
    """
    Convert a skill into a standard format.
    """

    if not skill:
        return ""

    return str(skill).strip().lower()


def analyze_job_requirements(required_skills):
    """
    Clean and normalize job-required skills.
    """

    if not required_skills:
        return []

    normalized_skills = [
        normalize_skill(skill)
        for skill in required_skills
    ]

    normalized_skills = [
        skill
        for skill in normalized_skills
        if skill
    ]

    return list(dict.fromkeys(normalized_skills))


def match_resume_skills(resume_skills, required_skills):
    """
    Compare resume skills with job requirements.
    """

    resume_skills = {
        normalize_skill(skill)
        for skill in resume_skills
        if normalize_skill(skill)
    }

    required_skills = analyze_job_requirements(
        required_skills
    )

    matched_skills = [
        skill
        for skill in required_skills
        if skill in resume_skills
    ]

    missing_skills = [
        skill
        for skill in required_skills
        if skill not in resume_skills
    ]

    return matched_skills, missing_skills


def calculate_match_percentage(
    matched_skills,
    required_skills
):
    """
    Calculate skill match percentage.
    """

    total_required = len(required_skills)

    if total_required == 0:
        return 0.0

    percentage = (
        len(matched_skills)
        / total_required
    ) * 100

    return round(percentage, 2)


def calculate_resume_score(
    matched_skills,
    required_skills
):
    """
    Calculate the current resume score.

    For this first version, the score is based
    on the percentage of required skills matched.
    """

    return calculate_match_percentage(
        matched_skills,
        required_skills
    )


def screen_resume(
    user_id,
    resume_id,
    job_id,
    required_skills
):
    """
    Screen one user's resume against job requirements.
    """

    resume = resumes_collection.find_one(
        {
            "resume_id": resume_id,
            "user_id": user_id,
        }
    )

    if not resume:
        return None, "Resume not found."

    resume_skills = resume.get("skills", [])

    if not resume_skills:
        return (
            None,
            "Resume has not been processed or no skills were found."
        )

    required_skills = analyze_job_requirements(
        required_skills
    )

    if not required_skills:
        return (
            None,
            "At least one required skill is needed."
        )

    matched_skills, missing_skills = (
        match_resume_skills(
            resume_skills,
            required_skills,
        )
    )

    match_percentage = calculate_match_percentage(
        matched_skills,
        required_skills,
    )

    resume_score = calculate_resume_score(
        matched_skills,
        required_skills,
    )

    screening_result = {
        "screening_id": str(uuid4()),
        "user_id": user_id,
        "resume_id": resume_id,
        "job_id": job_id,
        "required_skills": required_skills,
        "resume_skills": resume_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage,
        "resume_score": resume_score,
        "screened_at": datetime.now(timezone.utc),
    }

    ai_screening_collection.insert_one(
        screening_result
    )

    screening_result.pop("_id", None)

    return screening_result, None

from datetime import datetime, timezone
from uuid import uuid4

from recruiters.database import jobs_collection
from resumes.database import resumes_collection

from .database import ai_screening_collection


# ==========================================
# NORMALIZE SKILLS
# ==========================================

def normalize_skill(skill):
    """
    Convert skill to a consistent format.
    """

    return (
        str(skill)
        .strip()
        .lower()
    )


# ==========================================
# GET JOB REQUIREMENTS
# ==========================================

def get_job_requirements(job_id):
    """
    Get required skills and job information.
    """

    job = jobs_collection.find_one(
        {
            "job_id": job_id
        }
    )

    if not job:
        return None

    required_skills = job.get(
        "required_skills",
        []
    )

    required_skills = [
        normalize_skill(skill)
        for skill in required_skills
        if skill
    ]

    return {
        "job_id": job.get(
            "job_id"
        ),

        "title": job.get(
            "title",
            ""
        ),

        "company_name": job.get(
            "company_name",
            ""
        ),

        "required_skills": list(
            dict.fromkeys(
                required_skills
            )
        ),

        "experience_required": job.get(
            "experience_required",
            ""
        ),

        "education_required": job.get(
            "education_required",
            ""
        ),
    }


# ==========================================
# GET RESUME SKILLS
# ==========================================

def get_resume_skills(
    resume_id,
    user_id=None
):
    """
    Get skills extracted from a resume.
    """

    query = {
        "resume_id": resume_id
    }

    if user_id:
        query["user_id"] = user_id

    resume = resumes_collection.find_one(
        query
    )

    if not resume:
        return None

    skills = resume.get(
        "skills",
        []
    )

    skills = [
        normalize_skill(skill)
        for skill in skills
        if skill
    ]

    return {
        "resume_id": resume.get(
            "resume_id"
        ),

        "user_id": resume.get(
            "user_id"
        ),

        "skills": list(
            dict.fromkeys(
                skills
            )
        ),

        "filename": resume.get(
            "original_filename",
            ""
        ),
    }

def calculate_skill_match(
    required_skills,
    resume_skills
):
    """
    Compare job skills with resume skills.
    """

    required = set(
        normalize_skill(skill)
        for skill in required_skills
    )

    resume = set(
        normalize_skill(skill)
        for skill in resume_skills
    )

    if not required:
        return {
            "matched_skills": [],
            "missing_skills": [],
            "match_percentage": 0,
        }

    matched = sorted(
        required.intersection(resume)
    )

    missing = sorted(
        required.difference(resume)
    )

    match_percentage = (
        len(matched)
        / len(required)
    ) * 100

    return {
        "matched_skills": matched,

        "missing_skills": missing,

        "match_percentage": round(
            match_percentage,
            2
        ),
    }

def calculate_resume_score(
    match_percentage,
    resume
):
    """
    Calculate an overall resume score.

    Current version primarily uses
    skill matching. Additional factors
    can be added later.
    """

    skill_score = match_percentage

    score = skill_score

    return round(
        min(max(score, 0), 100),
        2
    )

def screen_resume(
    job_id,
    resume_id,
    user_id=None
):
    """
    Screen one resume against one job.
    """

    # ======================================
    # JOB
    # ======================================

    job = get_job_requirements(
        job_id
    )

    if not job:
        return None, "Job not found."


    # ======================================
    # RESUME
    # ======================================

    resume = get_resume_skills(
        resume_id,
        user_id
    )

    if not resume:
        return None, "Resume not found."


    # ======================================
    # MATCH
    # ======================================

    match_result = calculate_skill_match(
        job["required_skills"],
        resume["skills"]
    )


    # ======================================
    # SCORE
    # ======================================

    resume_score = calculate_resume_score(
        match_result["match_percentage"],
        resume
    )


    # ======================================
    # SAVE RESULT
    # ======================================

    now = datetime.now(
        timezone.utc
    )

    screening = {
        "screening_id": str(
            uuid4()
        ),

        "job_id": job["job_id"],

        "resume_id": resume["resume_id"],

        "candidate_id": resume["user_id"],

        "job_title": job["title"],

        "company_name": job[
            "company_name"
        ],

        "required_skills": job[
            "required_skills"
        ],

        "resume_skills": resume[
            "skills"
        ],

        "matched_skills": match_result[
            "matched_skills"
        ],

        "missing_skills": match_result[
            "missing_skills"
        ],

        "match_percentage": match_result[
            "match_percentage"
        ],

        "resume_score": resume_score,

        "created_at": now,

        "updated_at": now,
    }


    ai_screening_collection.insert_one(
        screening
    )

    screening.pop(
        "_id",
        None
    )

    return screening, None