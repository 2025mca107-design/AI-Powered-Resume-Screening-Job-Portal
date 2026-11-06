// MongoDB Playground for the AI Resume Screening Portal.
// Connect VS Code to mongodb://127.0.0.1:27017 before running this file.

use("ai_resume_portal");

// Confirm the database and inspect available collections.
db.runCommand({ ping: 1 });
db.getCollectionNames();

// Project collections.
db.users.find().limit(20);
db.resumes.find().limit(20);
db.companies.find().limit(20);
db.recruiters.find().limit(20);
db.jobs.find().limit(20);
db.applications.find().limit(20);
db.ai_screening.find().limit(20);
