import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Search,
  BriefcaseBusiness,
  MapPin,
  Clock3,
  IndianRupee,
  ExternalLink,
  Trash2,
  ArrowRight,
  SlidersHorizontal,
  Sparkles,
  Building2,
  CalendarDays,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  FileSearch,
} from "lucide-react";

/*
|--------------------------------------------------------------------------
| SavedJobs.jsx
|--------------------------------------------------------------------------
| File:
| frontend/src/pages/jobseeker/SavedJobs.jsx
|
| Features:
| - Professional responsive black-and-white interface
| - Loads saved job objects from localStorage
| - Search, filtering, and sorting
| - Remove saved jobs with confirmation
| - Job details and application navigation
| - Empty state and error handling
| - Inline CSS; no separate CSS file required
|
| Storage key: savedJobs
|--------------------------------------------------------------------------
*/

const STORAGE_KEY = "savedJobs";

const SAMPLE_JOBS = [];

function getJobId(job) {
  if (!job || typeof job !== "object") return "";

  const id = job.id ?? job._id ?? job.job_id ?? job.jobId;

  return id == null ? "" : String(id);
}

function getJobTitle(job) {
  return (
    job?.title ||
    job?.job_title ||
    job?.position ||
    job?.role ||
    "Untitled Position"
  );
}

function getCompany(job) {
  const company =
    job?.company_name ||
    job?.companyName ||
    job?.company ||
    job?.employer_name ||
    job?.employer;

  if (typeof company === "string") return company;

  if (company && typeof company === "object") {
    return company.name || company.company_name || "Company not specified";
  }

  return "Company not specified";
}

function getLocation(job) {
  return (
    job?.location ||
    job?.city ||
    job?.job_location ||
    job?.address ||
    "Location not specified"
  );
}

function getEmploymentType(job) {
  return (
    job?.employment_type ||
    job?.employmentType ||
    job?.job_type ||
    job?.type ||
    "Full-time"
  );
}

function getSalary(job) {
  const salary =
    job?.salary_range ||
    job?.salaryRange ||
    job?.salary ||
    job?.package ||
    "";

  if (typeof salary === "number") {
    return `â‚¹${salary.toLocaleString("en-IN")}`;
  }

  if (typeof salary === "string" && salary.trim()) {
    return salary.trim();
  }

  if (salary && typeof salary === "object") {
    const min = salary.min ?? salary.minimum;
    const max = salary.max ?? salary.maximum;

    if (min != null && max != null) {
      return `â‚¹${Number(min).toLocaleString("en-IN")} â€“ â‚¹${Number(
        max
      ).toLocaleString("en-IN")}`;
    }

    if (min != null) {
      return `From â‚¹${Number(min).toLocaleString("en-IN")}`;
    }

    if (max != null) {
      return `Up to â‚¹${Number(max).toLocaleString("en-IN")}`;
    }
  }

  return "Salary not disclosed";
}

function getDescription(job) {
  return (
    job?.description ||
    job?.job_description ||
    job?.summary ||
    "Open this listing to learn more about the responsibilities and requirements."
  );
}

function getSkills(job) {
  const raw =
    job?.required_skills ||
    job?.requiredSkills ||
    job?.skills ||
    job?.skill_set ||
    [];

  if (Array.isArray(raw)) {
    return raw
      .map((skill) =>
        typeof skill === "string"
          ? skill.trim()
          : skill?.name || skill?.label || ""
      )
      .filter(Boolean)
      .slice(0, 5);
  }

  if (typeof raw === "string") {
    return raw
      .split(/[,|]/)
      .map((skill) => skill.trim())
      .filter(Boolean)
      .slice(0, 5);
  }

  return [];
}

function getDate(job) {
  return (
    job?.saved_at ||
    job?.savedAt ||
    job?.created_at ||
    job?.createdAt ||
    job?.posted_at ||
    job?.postedAt ||
    ""
  );
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function loadSavedJobs() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      console.warn("Saved jobs storage must contain an array.");
      return [];
    }

    // Only complete job objects can be displayed without fetching
    // the corresponding job details from a backend API.
    return parsed.filter(
      (job) => job && typeof job === "object" && !Array.isArray(job)
    );
  } catch (error) {
    console.error("Unable to load saved jobs:", error);
    return [];
  }
}

function saveJobsToStorage(jobs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    return true;
  } catch (error) {
    console.error("Unable to persist saved jobs:", error);
    return false;
  }
}

const CSS = `
.saved-jobs-page,
.saved-jobs-page * {
  box-sizing: border-box;
}

.saved-jobs-page {
  min-height: 100vh;
  padding: 34px;
  background: #f7f7f7;
  color: #171717;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}

.saved-jobs-container {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
}

.saved-jobs-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-bottom: 25px;
  color: #858585;
  font-size: 12px;
}

.saved-jobs-breadcrumb a {
  color: #666;
  text-decoration: none;
}

.saved-jobs-breadcrumb a:hover {
  color: #111;
  text-decoration: underline;
}

.saved-jobs-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 28px;
}

.saved-jobs-heading-copy {
  min-width: 0;
}

.saved-jobs-eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 11px;
  color: #666;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.saved-jobs-eyebrow svg {
  width: 15px;
  height: 15px;
}

.saved-jobs-title {
  margin: 0;
  color: #171717;
  font-size: clamp(28px, 4vw, 39px);
  font-weight: 800;
  letter-spacing: -1.5px;
  line-height: 1.2;
}

.saved-jobs-subtitle {
  max-width: 620px;
  margin: 12px 0 0;
  color: #737373;
  font-size: 14px;
  line-height: 1.8;
}

.saved-jobs-count {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 9px;
  padding: 12px 15px;
  color: #262626;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
}

.saved-jobs-count svg {
  width: 17px;
  height: 17px;
}

.saved-jobs-count-number {
  display: grid;
  place-items: center;
  min-width: 25px;
  height: 25px;
  padding: 0 6px;
  color: #fff;
  background: #171717;
  border-radius: 7px;
  font-size: 12px;
}

.saved-jobs-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.saved-jobs-stat {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 19px;
  background: #fff;
  border: 1px solid #e9e9e9;
  border-radius: 15px;
}

.saved-jobs-stat-icon {
  display: grid;
  flex: 0 0 43px;
  place-items: center;
  width: 43px;
  height: 43px;
  color: #fff;
  background: #191919;
  border-radius: 12px;
}

.saved-jobs-stat-icon svg {
  width: 20px;
  height: 20px;
}

.saved-jobs-stat-label {
  display: block;
  margin-bottom: 5px;
  color: #777;
  font-size: 11px;
  font-weight: 600;
}

.saved-jobs-stat-value {
  display: block;
  color: #171717;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.saved-jobs-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 19px;
  padding: 15px;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 14px;
}

.saved-jobs-search {
  position: relative;
  flex: 1;
  min-width: 160px;
}

.saved-jobs-search > svg {
  position: absolute;
  top: 50%;
  left: 13px;
  width: 17px;
  height: 17px;
  color: #858585;
  transform: translateY(-50%);
  pointer-events: none;
}

.saved-jobs-search input {
  width: 100%;
  min-height: 43px;
  padding: 0 14px 0 40px;
  color: #202020;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  border-radius: 9px;
  outline: none;
  font: inherit;
  font-size: 12px;
}

.saved-jobs-search input:focus,
.saved-jobs-select:focus {
  border-color: #555;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.06);
}

.saved-jobs-select {
  min-height: 43px;
  max-width: 190px;
  padding: 0 32px 0 12px;
  color: #333;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 9px;
  outline: none;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.saved-jobs-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 0 12px;
  color: #555;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.saved-jobs-clear:hover {
  color: #111;
  background: #f6f6f6;
}

.saved-jobs-clear svg {
  width: 15px;
  height: 15px;
}

.saved-jobs-results-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin: 0 0 14px;
}

.saved-jobs-results-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
}

.saved-jobs-results-subtitle {
  margin-top: 5px;
  color: #858585;
  font-size: 11px;
}

.saved-jobs-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.saved-job-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 22px;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 16px;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.saved-job-card:hover {
  border-color: #cfcfcf;
  box-shadow: 0 9px 26px rgba(0, 0, 0, 0.035);
}

.saved-job-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.saved-job-company-mark {
  display: grid;
  flex: 0 0 49px;
  place-items: center;
  width: 49px;
  height: 49px;
  color: #222;
  background: #f2f2f2;
  border: 1px solid #e8e8e8;
  border-radius: 13px;
}

.saved-job-company-mark svg {
  width: 23px;
  height: 23px;
}

.saved-job-card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.saved-job-icon-button {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  padding: 0;
  color: #6b6b6b;
  background: #fff;
  border: 1px solid #e9e9e9;
  border-radius: 9px;
  cursor: pointer;
}

.saved-job-icon-button:hover {
  color: #111;
  background: #f4f4f4;
}

.saved-job-icon-button.danger:hover {
  color: #a32020;
  background: #fff4f4;
  border-color: #efcece;
}

.saved-job-icon-button svg {
  width: 16px;
  height: 16px;
}

.saved-job-title {
  margin: 17px 0 7px;
  color: #171717;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.4px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.saved-job-company {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #626262;
  font-size: 12px;
  font-weight: 600;
}

.saved-job-company svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.saved-job-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-top: 17px;
  padding: 14px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.saved-job-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 11px;
}

.saved-job-meta-item svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.saved-job-salary {
  margin-top: 15px;
  color: #202020;
  font-size: 13px;
  font-weight: 750;
}

.saved-job-description {
  display: -webkit-box;
  overflow: hidden;
  margin: 12px 0 0;
  color: #777;
  font-size: 12px;
  line-height: 1.8;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.saved-job-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 15px;
}

.saved-job-skill {
  display: inline-flex;
  align-items: center;
  min-height: 27px;
  padding: 5px 9px;
  color: #454545;
  background: #f6f6f6;
  border: 1px solid #ececec;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 600;
}

.saved-job-saved-date {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 17px;
  color: #858585;
  font-size: 10px;
}

.saved-job-saved-date svg {
  width: 13px;
  height: 13px;
}

.saved-job-card-footer {
  display: flex;
  gap: 10px;
  margin-top: auto;
  padding-top: 20px;
}

.saved-job-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 15px;
  border: 1px solid #1b1b1b;
  border-radius: 9px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}

.saved-job-button svg {
  width: 15px;
  height: 15px;
}

.saved-job-button-primary {
  flex: 1;
  color: #fff;
  background: #171717;
}

.saved-job-button-primary:hover {
  background: #373737;
}

.saved-job-button-secondary {
  color: #292929;
  background: #fff;
}

.saved-job-button-secondary:hover {
  background: #f3f3f3;
}

.saved-jobs-empty {
  grid-column: 1 / -1;
  padding: 60px 22px;
  background: #fff;
  border: 1px dashed #d9d9d9;
  border-radius: 16px;
  text-align: center;
}

.saved-jobs-empty-icon {
  display: grid;
  place-items: center;
  width: 65px;
  height: 65px;
  margin: 0 auto 18px;
  color: #252525;
  background: #f3f3f3;
  border-radius: 18px;
}

.saved-jobs-empty-icon svg {
  width: 29px;
  height: 29px;
}

.saved-jobs-empty h3 {
  margin: 0;
  color: #222;
  font-size: 20px;
  font-weight: 800;
}

.saved-jobs-empty p {
  max-width: 430px;
  margin: 10px auto 22px;
  color: #777;
  font-size: 13px;
  line-height: 1.8;
}

.saved-jobs-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 18px;
  padding: 13px 15px;
  color: #333;
  background: #fff;
  border: 1px solid #e4e4e4;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.6;
}

.saved-jobs-alert svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

.saved-jobs-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 1200;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(420px, calc(100vw - 32px));
  padding: 14px 17px;
  color: #fff;
  background: #181818;
  border: 1px solid #333;
  border-radius: 11px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.16);
  font-size: 12px;
  font-weight: 600;
}

.saved-jobs-toast svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

.saved-jobs-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.48);
}

.saved-jobs-modal {
  width: 100%;
  max-width: 410px;
  padding: 25px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 16px;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.18);
}

.saved-jobs-modal-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 17px;
  color: #242424;
  background: #f2f2f2;
  border-radius: 12px;
}

.saved-jobs-modal-icon svg {
  width: 21px;
  height: 21px;
}

.saved-jobs-modal h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
}

.saved-jobs-modal p {
  margin: 10px 0 22px;
  color: #707070;
  font-size: 13px;
  line-height: 1.8;
}

.saved-jobs-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.saved-jobs-page button:focus-visible,
.saved-jobs-page a:focus-visible,
.saved-jobs-page input:focus-visible,
.saved-jobs-page select:focus-visible {
  outline: 2px solid #555;
  outline-offset: 3px;
}

@media (max-width: 1000px) {
  .saved-jobs-page {
    padding: 27px 22px;
  }

  .saved-jobs-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .saved-jobs-page {
    padding: 78px 16px 24px;
  }

  .saved-jobs-heading {
    flex-direction: column;
    gap: 18px;
  }

  .saved-jobs-stats {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .saved-jobs-stat {
    padding: 14px;
  }

  .saved-jobs-toolbar {
    align-items: stretch;
    flex-direction: column;
    padding: 12px;
  }

  .saved-jobs-search {
    min-width: 0;
  }

  .saved-jobs-select {
    max-width: none;
    width: 100%;
  }

  .saved-jobs-clear {
    width: 100%;
  }

  .saved-job-card {
    padding: 17px;
  }

  .saved-job-title {
    font-size: 17px;
  }

  .saved-job-card-footer {
    flex-direction: column;
  }

  .saved-job-button {
    width: 100%;
  }

  .saved-jobs-empty {
    padding: 42px 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .saved-jobs-page *,
  .saved-jobs-page *::before,
  .saved-jobs-page *::after {
    transition-duration: 0.01ms !important;
  }
}
`;

export default function SavedJobs({
  initialJobs,
  storageKey = STORAGE_KEY,
  onRemove,
  onApply,
  onViewJob,
}) {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState(() => {
    if (Array.isArray(initialJobs)) {
      return initialJobs.filter(
        (job) => job && typeof job === "object"
      );
    }

    return loadSavedJobs();
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [toast, setToast] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const isControlled = Array.isArray(initialJobs);

  useEffect(() => {
    if (!isControlled) {
      setSavedJobs(loadSavedJobs());
    }
  }, [isControlled]);

  useEffect(() => {
    if (isControlled) return;

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify(savedJobs)
      );
    } catch (error) {
      console.error("Could not synchronize saved jobs:", error);
      setErrorMessage(
        "Your changes are visible, but browser storage could not be updated."
      );
    }
  }, [savedJobs, storageKey, isControlled]);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = window.setTimeout(() => {
      setToast("");
    }, 2800);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const availableTypes = useMemo(() => {
    const types = savedJobs
      .map((job) => getEmploymentType(job))
      .filter(Boolean);

    return [...new Set(types)].sort((a, b) => a.localeCompare(b));
  }, [savedJobs]);

  const filteredJobs = useMemo(() => {
    const query = normalizeText(search);

    const result = savedJobs.filter((job) => {
      const searchableText = [
        getJobTitle(job),
        getCompany(job),
        getLocation(job),
        getEmploymentType(job),
        getDescription(job),
        ...getSkills(job),
      ]
        .map(normalizeText)
        .join(" ");

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesType =
        typeFilter === "all" ||
        normalizeText(getEmploymentType(job)) ===
          normalizeText(typeFilter);

      return matchesSearch && matchesType;
    });

    result.sort((a, b) => {
      if (sortBy === "title") {
        return getJobTitle(a).localeCompare(getJobTitle(b));
      }

      if (sortBy === "company") {
        return getCompany(a).localeCompare(getCompany(b));
      }

      if (sortBy === "salary") {
        const getNumericSalary = (job) => {
          const match = getSalary(job).replace(/,/g, "").match(/\d+/);
          return match ? Number(match[0]) : 0;
        };

        return getNumericSalary(b) - getNumericSalary(a);
      }

      const dateA = new Date(getDate(a)).getTime() || 0;
      const dateB = new Date(getDate(b)).getTime() || 0;

      return dateB - dateA;
    });

    return result;
  }, [savedJobs, search, typeFilter, sortBy]);

  const persistJobs = (nextJobs) => {
    if (isControlled) {
      setSavedJobs(nextJobs);
      return true;
    }

    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify(nextJobs)
      );
      setSavedJobs(nextJobs);
      setErrorMessage("");
      return true;
    } catch (error) {
      console.error("Unable to save job changes:", error);
      setErrorMessage(
        "Could not save this change. Check your browser storage settings and try again."
      );
      return false;
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;

    const targetId = getJobId(removeTarget);

    if (!targetId) {
      setErrorMessage(
        "This job has no unique ID. Add an id, _id, or job_id field before removing it."
      );
      setRemoveTarget(null);
      return;
    }

    setBusyId(targetId);
    setErrorMessage("");

    try {
      if (typeof onRemove === "function") {
        await onRemove(removeTarget);
      }

      const nextJobs = savedJobs.filter(
        (job) => getJobId(job) !== targetId
      );

      const persisted = persistJobs(nextJobs);

      if (persisted) {
        setToast("Job removed from your saved list.");
        setRemoveTarget(null);
      }
    } catch (error) {
      console.error("Failed to remove saved job:", error);
      setErrorMessage(
        error?.message || "Unable to remove this job. Please try again."
      );
    } finally {
      setBusyId("");
    }
  };

  const handleView = async (job) => {
    const id = getJobId(job);

    if (typeof onViewJob === "function") {
      try {
        await onViewJob(job);
      } catch (error) {
        console.error("Unable to open job:", error);
        setErrorMessage("Unable to open this job. Please try again.");
      }
      return;
    }

    if (!id) {
      setErrorMessage(
        "This job has no unique ID, so its details page cannot be opened."
      );
      return;
    }

    navigate(`/jobs/${encodeURIComponent(id)}`);
  };

  const handleApply = async (job) => {
    const id = getJobId(job);

    if (!id) {
      setErrorMessage(
        "This job has no unique ID, so you cannot open its application page."
      );
      return;
    }

    if (typeof onApply === "function") {
      try {
        await onApply(job);
      } catch (error) {
        console.error("Unable to start job application:", error);
        setErrorMessage(
          error?.message || "Unable to start your application."
        );
      }
      return;
    }

    navigate(`/jobs/${encodeURIComponent(id)}/apply`);
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setSortBy("recent");
  };

  const hasFilters =
    search.trim() !== "" ||
    typeFilter !== "all" ||
    sortBy !== "recent";

  return (
    <main className="saved-jobs-page">
      <style>{CSS}</style>

      <div className="saved-jobs-container">
        <nav className="saved-jobs-breadcrumb" aria-label="Breadcrumb">
          <Link to="/job-seeker/dashboard">Dashboard</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Saved Jobs</span>
        </nav>

        <header className="saved-jobs-heading">
          <div className="saved-jobs-heading-copy">
            <div className="saved-jobs-eyebrow">
              <Bookmark />
              Your career workspace
            </div>

            <h1 className="saved-jobs-title">Saved Jobs</h1>

            <p className="saved-jobs-subtitle">
              Keep track of opportunities that interest you.
              Review job details, find the right match, and apply
              when you are ready.
            </p>
          </div>

          <div className="saved-jobs-count">
            <Bookmark />
            Saved
            <span className="saved-jobs-count-number">
              {savedJobs.length}
            </span>
          </div>
        </header>

        {errorMessage && (
          <div className="saved-jobs-alert" role="alert">
            <AlertCircle />
            <span>{errorMessage}</span>
            <button
              type="button"
              className="saved-job-icon-button"
              aria-label="Dismiss error"
              onClick={() => setErrorMessage("")}
            >
              <X />
            </button>
          </div>
        )}

        <section className="saved-jobs-stats" aria-label="Saved jobs summary">
          <div className="saved-jobs-stat">
            <div className="saved-jobs-stat-icon">
              <Bookmark />
            </div>
            <div>
              <span className="saved-jobs-stat-label">
                Total Saved
              </span>
              <strong className="saved-jobs-stat-value">
                {savedJobs.length}
              </strong>
            </div>
          </div>

          <div className="saved-jobs-stat">
            <div className="saved-jobs-stat-icon">
              <Building2 />
            </div>
            <div>
              <span className="saved-jobs-stat-label">
                Companies
              </span>
              <strong className="saved-jobs-stat-value">
                {
                  new Set(
                    savedJobs.map((job) =>
                      normalizeText(getCompany(job))
                    )
                  ).size
                }
              </strong>
            </div>
          </div>

          <div className="saved-jobs-stat">
            <div className="saved-jobs-stat-icon">
              <FileSearch />
            </div>
            <div>
              <span className="saved-jobs-stat-label">
                Matching Results
              </span>
              <strong className="saved-jobs-stat-value">
                {filteredJobs.length}
              </strong>
            </div>
          </div>
        </section>

        <section
          className="saved-jobs-toolbar"
          aria-label="Search and filter saved jobs"
        >
          <div className="saved-jobs-search">
            <Search />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search job title, company, location or skill..."
              aria-label="Search saved jobs"
              maxLength={120}
            />
          </div>

          <select
            className="saved-jobs-select"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Filter by employment type"
          >
            <option value="all">All employment types</option>
            {availableTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            className="saved-jobs-select"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort saved jobs"
          >
            <option value="recent">Recently saved</option>
            <option value="title">Job title Aâ€“Z</option>
            <option value="company">Company Aâ€“Z</option>
            <option value="salary">Salary: high to low</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              className="saved-jobs-clear"
              onClick={clearFilters}
            >
              <RefreshCw />
              Reset
            </button>
          )}
        </section>

        <section aria-labelledby="saved-jobs-results-title">
          <div className="saved-jobs-results-heading">
            <div>
              <h2
                id="saved-jobs-results-title"
                className="saved-jobs-results-title"
              >
                Your saved opportunities
              </h2>
              <div className="saved-jobs-results-subtitle">
                Showing {filteredJobs.length} of {savedJobs.length} saved jobs
              </div>
            </div>
          </div>

          <div className="saved-jobs-list">
            {filteredJobs.length === 0 ? (
              <div className="saved-jobs-empty">
                <div className="saved-jobs-empty-icon">
                  {savedJobs.length === 0 ? (
                    <Bookmark />
                  ) : (
                    <Search />
                  )}
                </div>

                <h3>
                  {savedJobs.length === 0
                    ? "No saved jobs yet"
                    : "No jobs match your search"}
                </h3>

                <p>
                  {savedJobs.length === 0
                    ? "Explore available positions and save the ones you want to revisit. Your saved opportunities will appear here."
                    : "Try a different keyword or change your filters to find the job you saved."}
                </p>

                {savedJobs.length === 0 ? (
                  <Link
                    to="/jobs"
                    className="saved-job-button saved-job-button-primary"
                  >
                    <Search />
                    Explore Jobs
                    <ArrowRight />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="saved-job-button saved-job-button-primary"
                    onClick={clearFilters}
                  >
                    <RefreshCw />
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filteredJobs.map((job, index) => {
                const id = getJobId(job);
                const title = getJobTitle(job);
                const company = getCompany(job);
                const location = getLocation(job);
                const skills = getSkills(job);
                const savedDate = getDate(job);
                const isBusy = busyId === id;

                return (
                  <article
                    className="saved-job-card"
                    key={id || `${title}-${company}-${index}`}
                  >
                    <div className="saved-job-card-top">
                      <div className="saved-job-company-mark">
                        <BriefcaseBusiness />
                      </div>

                      <div className="saved-job-card-actions">
                        <button
                          type="button"
                          className="saved-job-icon-button"
                          onClick={() => handleView(job)}
                          aria-label={`View ${title}`}
                          title="View job details"
                        >
                          <ExternalLink />
                        </button>

                        <button
                          type="button"
                          className="saved-job-icon-button danger"
                          onClick={() => setRemoveTarget(job)}
                          aria-label={`Remove ${title} from saved jobs`}
                          title="Remove saved job"
                          disabled={isBusy}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </div>

                    <h3 className="saved-job-title">{title}</h3>

                    <div className="saved-job-company">
                      <Building2 />
                      <span>{company}</span>
                    </div>

                    <div className="saved-job-meta">
                      <span className="saved-job-meta-item">
                        <MapPin />
                        {location}
                      </span>

                      <span className="saved-job-meta-item">
                        <Clock3 />
                        {getEmploymentType(job)}
                      </span>
                    </div>

                    <div className="saved-job-salary">
                      <IndianRupee
                        style={{
                          width: 15,
                          height: 15,
                          display: "inline",
                          verticalAlign: "middle",
                          marginRight: 3,
                        }}
                      />
                      {getSalary(job)}
                    </div>

                    <p className="saved-job-description">
                      {getDescription(job)}
                    </p>

                    {skills.length > 0 && (
                      <div
                        className="saved-job-skills"
                        aria-label="Required skills"
                      >
                        {skills.map((skill) => (
                          <span className="saved-job-skill" key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="saved-job-saved-date">
                      <CalendarDays />
                      Date: {formatDate(savedDate)}
                    </div>

                    <div className="saved-job-card-footer">
                      <button
                        type="button"
                        className="saved-job-button saved-job-button-secondary"
                        onClick={() => handleView(job)}
                      >
                        View Details
                        <ExternalLink />
                      </button>

                      <button
                        type="button"
                        className="saved-job-button saved-job-button-primary"
                        onClick={() => handleApply(job)}
                        disabled={isBusy}
                      >
                        Apply Now
                        <ArrowRight />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>

      {toast && (
        <div className="saved-jobs-toast" role="status">
          <CheckCircle2 />
          {toast}
        </div>
      )}

      {removeTarget && (
        <div
          className="saved-jobs-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRemoveTarget(null);
            }
          }}
        >
          <section
            className="saved-jobs-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-saved-job-title"
          >
            <div className="saved-jobs-modal-icon">
              <Trash2 />
            </div>

            <h3 id="remove-saved-job-title">
              Remove saved job?
            </h3>

            <p>
              Remove â€œ{getJobTitle(removeTarget)}â€ from your saved
              list? You can search for this job again later.
            </p>

            <div className="saved-jobs-modal-actions">
              <button
                type="button"
                className="saved-job-button saved-job-button-secondary"
                onClick={() => setRemoveTarget(null)}
                disabled={Boolean(busyId)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="saved-job-button saved-job-button-primary"
                onClick={handleRemove}
                disabled={Boolean(busyId)}
              >
                {busyId ? "Removing..." : "Remove Job"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

