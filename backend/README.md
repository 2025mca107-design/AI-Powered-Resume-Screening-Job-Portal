# Resume APIs

## Local setup

1. Copy `backend/.env.example` to `backend/.env` and replace
   `DJANGO_SECRET_KEY` with a long random value. Keep `DJANGO_DEBUG=true` only
   for development. For production, set `DJANGO_DEBUG=false`, configure
   `DJANGO_ALLOWED_HOSTS`, and set CORS/SMTP values for your deployment.
2. Install the packages in `backend/requirements.txt` in the backend Python
   environment.
3. Start MongoDB locally or configure `MONGODB_URI`. On Windows, the local
   `MongoDB` service starts automatically with the computer; check it with
   `Get-Service MongoDB` and, if stopped, start it from an elevated PowerShell
   with `Start-Service MongoDB`. Application records are stored in the
   database named by `MONGODB_DB_NAME` (`ai_resume_portal` by default).
   Django's SQLite database is reserved for Django's built-in admin/session
   tables.
4. From `backend`, run `python manage.py check` and then
   `python manage.py runserver`.
5. Copy `frontend/.env.example` to `frontend/.env`, then run `npm install` and
   `npm run dev` from `frontend`.

In development, password-reset links are written to the backend terminal by
Django's console email backend. Configure SMTP in `backend/.env` for deployed
environments. Links expire after one hour and are single-use.

To provision an administrator, run `python create_admin.py` from `backend`.
Set `ADMIN_EMAIL` in the environment (or enter it at the prompt); for a new
account, set `ADMIN_PASSWORD` or enter a password at the hidden prompt. The
script uses the MongoDB settings from `.env` and never prints credentials.
Accounts with legacy plaintext passwords are upgraded to Django password
hashes the next time they successfully sign in.

Admin APIs are under `/api/admin/` and require a JWT for an account with the
`admin` role. User deletion deactivates accounts, and job deletion closes
jobs, preserving related applications and auditability.

All endpoints below use the JWT access token as a Bearer token in Postman:

```text
Authorization -> Type: Bearer Token -> Token: YOUR_ACCESS_TOKEN
```

## Upload a resume with Postman

Use the following request:

- **Method:** `POST`
- **URL:** `http://127.0.0.1:8000/api/resumes/upload/`
- **Authorization:** Bearer Token containing only the JWT access token
- **Body:** `form-data`

Add these form-data fields:

| Key | Type | Value |
| --- | --- | --- |
| `title` | Text | `My Professional Resume` |
| `resume` | File | Select a PDF resume |

Do not use `raw` JSON for file uploads.

A successful request stores the PDF under `media/resumes/<user_id>/`, then
extracts its text and skills before returning. The response includes the
extracted `skills`, `parsed_data`, `resume_score`, and `processing_status`.
The resume score is a deterministic completeness estimate based on contact
details, skills, and common resume sections; it does not depend on a job's
requirements.

Opening the URL directly in a browser sends `GET`. The endpoint returns
instructions for using `POST`; it does not upload a file for `GET` requests.

## List resumes

```text
GET http://127.0.0.1:8000/api/resumes/
```

Returns all resumes belonging to the authenticated user.

## Get resume details

```text
GET http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/
```

## View a resume PDF

```text
GET http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/view/
```

The PDF view is JWT protected, so test it through Postman with the Bearer
token.

## Set the default resume

```text
PUT http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/default/
```

No request body is required. Only one resume per user is marked as default.

## Delete a resume

```text
DELETE http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/delete/
```

This removes both the MongoDB metadata and the physical PDF file. If the
deleted resume was default, the newest remaining resume becomes default.

## Reprocess a resume

Resume analysis runs automatically during upload. To retry analysis for an
existing resume, copy its `resume_id` and send:

```text
POST http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/process/
```

No request body is required. The response contains the extracted `parsed_data`,
detected `skills`, `resume_score`, and a `processing_status` of `completed`.

The resume details endpoint includes `raw_text`, `parsed_data`, `skills`,
`resume_score`, `processing_status`, and `processed_at`:

```text
GET http://127.0.0.1:8000/api/resumes/YOUR_RESUME_ID/
```

## Check resume metadata in MongoDB

```text
mongosh
use ai_resume_portal
db.resumes.find().pretty()
```

## Screen a resume

Use Postman with the job seeker's JWT access token:

```text
Authorization -> Type: Bearer Token -> Token: YOUR_ACCESS_TOKEN
```

Send raw JSON:

```text
POST http://127.0.0.1:8000/api/ai-screening/screen/
```

```json
{
  "job_id": "YOUR_JOB_ID",
  "resume_id": "YOUR_RESUME_ID"
}
```

The job must contain its required skills, and the resume must be processed
before screening. A successful response includes `screening_id`, candidate and
job details, required and resume skills, matched and missing skills,
`match_percentage`, and `resume_score`.

### Current screening behavior

The first implementation is a rule-based screening engine. It compares the
skills already extracted from the resume with the job's required skills, so
matching currently depends on normalized text values:

```text
Job skill:    React
Resume skill: React
              -> match
```

It does not yet use a Transformer or LLM for semantic similarity. A future NLP
enhancement can recognize related terms such as `Machine Learning`, `ML`,
`scikit-learn`, and `predictive modeling` using embeddings or Sentence
Transformers instead of requiring exact skill names.

## AI job and candidate recommendations

The AI matching endpoints compare normalized skills and TF-IDF text similarity.
Use the job seeker's token for job recommendations:

```text
Job: Python Django Developer
          |
   All applicants
          |
  Candidate A  92%
  Candidate B  78%
  Candidate C  61%
          |
   AI candidate ranking
```

```text
POST http://127.0.0.1:8000/api/ai-matching/recommended-jobs/
```

```json
{
  "resume_id": "YOUR_RESUME_ID",
  "limit": 10
}
```

The response contains `success`, `count`, and recommendations ordered by
`match_percentage`. Each recommendation includes matched and missing skills,
`skill_match_percentage`, `text_similarity`, and the final `match_percentage`.

Recruiters can rank candidates who applied to one of their jobs:

```text
POST http://127.0.0.1:8000/api/ai-matching/recommended-candidates/
```

```json
{
  "job_id": "YOUR_JOB_ID",
  "limit": 20
}
```

This endpoint requires a recruiter JWT and returns `success`, `count`, and
`candidates` ordered by match score. Each candidate includes `rank`,
`candidate_id`, `application_id`, `resume_id`, matched and missing skills,
similarity scores, the final `match_percentage`, and `application_status`.

Example response:

```json
{
  "success": true,
  "message": "Resume screening completed.",
  "screening": {
    "screening_id": "YOUR_SCREENING_ID",
    "job_id": "job-001",
    "resume_id": "resume-001",
    "candidate_id": "user-001",
    "job_title": "Python Django Developer",
    "company_name": "Tech Solutions Pvt Ltd",
    "required_skills": ["python", "django", "mongodb", "react", "docker"],
    "resume_skills": ["python", "django", "mongodb", "git"],
    "matched_skills": ["django", "mongodb", "python"],
    "missing_skills": ["docker", "react"],
    "match_percentage": 60.0,
    "resume_score": 60.0
  }
}
```

## Recruiter company and profile

Log in with a user whose role is `recruiter`, then use the access token as a
Bearer token in Postman.

### Save company

```text
POST http://127.0.0.1:8000/api/recruiters/company/save/
```

Send the company profile as raw JSON, including company name, industry, size,
website, description, contact details, and address fields.

### Save recruiter profile

```text
POST http://127.0.0.1:8000/api/recruiters/profile/save/
```

Send raw JSON with `first_name`, `last_name`, `designation`, `department`,
`phone`, and `bio`.

## Recruiter job management

Use the recruiter Bearer token with these endpoints:

```text
POST   http://127.0.0.1:8000/api/recruiters/jobs/create/
GET    http://127.0.0.1:8000/api/recruiters/jobs/
GET    http://127.0.0.1:8000/api/recruiters/jobs/YOUR_JOB_ID/
PUT    http://127.0.0.1:8000/api/recruiters/jobs/YOUR_JOB_ID/update/
DELETE http://127.0.0.1:8000/api/recruiters/jobs/YOUR_JOB_ID/delete/
```

Create and update requests use raw JSON with `title`, `description`, and a
non-empty `required_skills` list. A company profile must exist before posting
a job.

## Job search and details

These applicant-facing endpoints require a JWT access token in Postman:

```text
Authorization -> Type: Bearer Token -> Token: YOUR_ACCESS_TOKEN
```

### Search active jobs

```text
GET http://127.0.0.1:8000/api/applications/jobs/search/
```

Optional query parameters can be combined:

```text
GET http://127.0.0.1:8000/api/applications/jobs/search/?keyword=python
GET http://127.0.0.1:8000/api/applications/jobs/search/?location=Vadodara
GET http://127.0.0.1:8000/api/applications/jobs/search/?job_type=Full%20Time
GET http://127.0.0.1:8000/api/applications/jobs/search/?work_mode=Hybrid
GET http://127.0.0.1:8000/api/applications/jobs/search/?keyword=python&location=Vadodara&job_type=Full%20Time
```

The response contains `success`, `count`, and the matching active `jobs`.

### Get job details

Copy a `job_id` from the search response:

```text
GET http://127.0.0.1:8000/api/applications/jobs/YOUR_JOB_ID/
```

The response contains `success` and the selected active job in `job`. An
unknown or inactive job returns HTTP `404`.

## Apply for a job

In Postman, use the JWT access token:

```text
Authorization -> Type: Bearer Token -> Token: YOUR_ACCESS_TOKEN
```

Send a raw JSON request:

```text
POST http://127.0.0.1:8000/api/applications/apply/
```

```json
{
  "job_id": "YOUR_JOB_ID",
  "resume_id": "YOUR_RESUME_ID",
  "cover_letter": "I am interested in this position and believe my skills are a good match for this role."
}
```

The application must reference an active job and one of the authenticated
user's processed resumes. A successful response returns HTTP `201` with the
application metadata and an `applied` status.

Submitting the same `job_id` again for the same authenticated user returns:

```json
{
  "success": false,
  "message": "You have already applied for this job."
}
```

This enforces one application per job seeker and job.

## Connect the project to MongoDB in VS Code

The backend uses the shared PyMongo client in
`api/mongodb.py`. Its current local configuration is:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/
MONGODB_DB_NAME=ai_resume_portal
```

1. Install the **MongoDB for VS Code** extension.
2. The local MongoDB Windows service starts automatically. Check it with
   `Get-Service MongoDB`; if it is stopped, start it from an elevated
   PowerShell with `Start-Service MongoDB`.
3. Open the project folder
   `C:\MY 25\AI\AI-Resume-Screening-Portal` in VS Code.
4. Open the MongoDB panel, choose **Add Connection**, and enter:
   `mongodb://127.0.0.1:27017`.
5. Select the `ai_resume_portal` database.
6. Open `backend/mongodb_project.mongodb.js` and run it with **Playground:
   Run**.

The playground pings MongoDB and inspects the collections used by the
application: `users`, `resumes`, `companies`, `recruiters`, `jobs`,
`applications`, and `ai_screening`.

To verify the Django process uses the same connection, run from `backend`:

```text
..\venv\Scripts\python.exe manage.py check
```

The root API health check is available at:

```text
GET http://127.0.0.1:8000/api/mongodb-status/
```

## Resume selection before applying

Before submitting an application, load the authenticated job seeker's
uploaded resumes:

```text
GET http://127.0.0.1:8000/api/resumes/
```

Use the same JWT access token:

```text
Authorization -> Type: Bearer Token -> Token: YOUR_ACCESS_TOKEN
```

The response includes each resume's `resume_id`, title, filename,
`is_default`, and `processing_status`. Display these records as selectable
resume options in the application form. Only submit a resume after its
`processing_status` is `completed`.

Send the selected `resume_id` with the job application:

```text
POST http://127.0.0.1:8000/api/applications/apply/
```

```json
{
  "job_id": "YOUR_JOB_ID",
  "resume_id": "YOUR_SELECTED_RESUME_ID",
  "cover_letter": "I am interested in this position."
}
```

## My applications

Use a JWT belonging to the job seeker whose applications should be listed:

```text
GET http://127.0.0.1:8000/api/applications/my/
```

The response contains `success`, `count`, and the user's applications,
including the job, company, selected resume, cover letter, current status, and
application timestamp.

Filter the list by status when needed:

```text
GET http://127.0.0.1:8000/api/applications/my/?status=applied
GET http://127.0.0.1:8000/api/applications/my/?status=shortlisted
GET http://127.0.0.1:8000/api/applications/my/?status=rejected
GET http://127.0.0.1:8000/api/applications/my/?status=interview
```

### Application ownership and security

The endpoint always uses the authenticated JWT user's `user_id` when querying
MongoDB:

```text
{ "job_seeker_id": user_id }
```

Therefore, a job seeker can see only their own applications. User A's request
to `/api/applications/my/` cannot return User B's applications. The individual
application status endpoint applies the same ownership check.

## Application API structure

A job seeker frontend can use these endpoints:

```text
GET  /api/applications/jobs/search/
GET  /api/applications/jobs/<job_id>/
POST /api/applications/apply/
GET  /api/applications/my/
GET  /api/applications/my/<application_id>/status/
```

Use `application_id` from the list response to open the individual
application status/details view.
