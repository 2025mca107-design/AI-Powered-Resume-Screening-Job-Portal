import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  Globe2,
  BriefcaseBusiness,
  UsersRound,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000/api";
const COMPANY_ENDPOINTS = ["/admin/companies/", "/companies/"];

const emptyForm = {
  name: "",
  industry: "",
  size: "",
  website: "",
  location: "",
  address: "",
  description: "",
  status: "Active",
};

const styles = `
  .companies-page {
    min-height: 100%;
    background: #f5f7fa;
    color: #172033;
    padding: 28px;
    box-sizing: border-box;
  }

  .companies-container {
    max-width: 1500px;
    margin: 0 auto;
  }

  .companies-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 24px;
  }

  .companies-title-wrap {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .companies-title-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: #172033;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .companies-title {
    margin: 0;
    font-size: 26px;
    line-height: 1.2;
    font-weight: 750;
    letter-spacing: -0.4px;
  }

  .companies-subtitle {
    margin: 7px 0 0;
    color: #748094;
    font-size: 14px;
  }

  .companies-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .company-btn {
    border: 1px solid #d9dee7;
    background: #fff;
    color: #273248;
    min-height: 42px;
    padding: 0 15px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 650;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    transition: .18s ease;
  }

  .company-btn:hover {
    border-color: #aeb7c7;
    background: #f9fafb;
  }

  .company-btn-primary {
    background: #172033;
    color: #fff;
    border-color: #172033;
  }

  .company-btn-primary:hover {
    background: #0f1727;
    border-color: #0f1727;
  }

  .company-btn-danger {
    color: #b42318;
    border-color: #f1c5c1;
  }

  .company-btn-danger:hover {
    background: #fff5f4;
    border-color: #e8a7a1;
  }

  .company-btn-small {
    min-height: 34px;
    padding: 0 10px;
    font-size: 12px;
    border-radius: 7px;
  }

  .company-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }

  .company-stat {
    background: #fff;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    padding: 18px;
    display: flex;
    align-items: center;
    gap: 14px;
    box-shadow: 0 1px 2px rgba(16,24,40,.03);
  }

  .company-stat-icon {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f1f4f8;
    color: #344054;
    flex-shrink: 0;
  }

  .company-stat-value {
    font-size: 22px;
    font-weight: 750;
    line-height: 1.1;
  }

  .company-stat-label {
    margin-top: 4px;
    color: #7a8495;
    font-size: 12px;
  }

  .companies-card {
    background: #fff;
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(16,24,40,.03);
    overflow: hidden;
  }

  .companies-toolbar {
    padding: 16px;
    border-bottom: 1px solid #e6e9ee;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .company-search {
    position: relative;
    width: min(390px, 100%);
  }

  .company-search svg {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    color: #98a2b3;
  }

  .company-search input,
  .company-filter,
  .company-input,
  .company-textarea {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid #d9dee7;
    background: #fff;
    color: #172033;
    border-radius: 8px;
    outline: none;
    font: inherit;
    transition: .18s ease;
  }

  .company-search input {
    height: 42px;
    padding: 0 13px 0 40px;
    font-size: 13px;
  }

  .company-search input:focus,
  .company-filter:focus,
  .company-input:focus,
  .company-textarea:focus {
    border-color: #7a8495;
    box-shadow: 0 0 0 3px rgba(23,32,51,.07);
  }

  .company-toolbar-right {
    display: flex;
    gap: 9px;
    align-items: center;
  }

  .company-filter {
    width: 150px;
    height: 42px;
    padding: 0 11px;
    font-size: 13px;
  }

  .company-table-wrap {
    overflow-x: auto;
  }

  .company-table {
    width: 100%;
    min-width: 920px;
    border-collapse: collapse;
  }

  .company-table th {
    text-align: left;
    padding: 13px 16px;
    background: #fafbfc;
    border-bottom: 1px solid #e6e9ee;
    color: #667085;
    font-size: 11px;
    font-weight: 750;
    text-transform: uppercase;
    letter-spacing: .45px;
    white-space: nowrap;
  }

  .company-table td {
    padding: 15px 16px;
    border-bottom: 1px solid #edf0f3;
    font-size: 13px;
    vertical-align: middle;
  }

  .company-table tbody tr:hover {
    background: #fafbfc;
  }

  .company-name-cell {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 220px;
  }

  .company-avatar {
    width: 40px;
    height: 40px;
    border-radius: 9px;
    background: #172033;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 750;
    font-size: 13px;
    flex-shrink: 0;
  }

  .company-name {
    font-weight: 700;
    color: #1d2939;
  }

  .company-secondary {
    margin-top: 3px;
    color: #98a2b3;
    font-size: 11px;
  }

  .company-location {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #667085;
  }

  .company-status {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
  }

  .company-status.active {
    color: #16794c;
    background: #ecfdf3;
  }

  .company-status.inactive {
    color: #b42318;
    background: #fef3f2;
  }

  .company-job-count {
    font-weight: 700;
    color: #344054;
  }

  .company-actions-cell {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .company-icon-btn {
    width: 34px;
    height: 34px;
    border: 1px solid #dfe3e8;
    background: #fff;
    color: #475467;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .company-icon-btn:hover {
    background: #f7f8fa;
    border-color: #c9ced7;
  }

  .company-icon-btn.delete:hover {
    color: #b42318;
    background: #fff5f4;
    border-color: #f1c5c1;
  }

  .companies-empty,
  .companies-loading {
    padding: 65px 20px;
    text-align: center;
    color: #667085;
  }

  .company-empty-icon {
    width: 52px;
    height: 52px;
    margin: 0 auto 12px;
    border-radius: 12px;
    background: #f2f4f7;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #667085;
  }

  .companies-empty h3 {
    margin: 0;
    color: #344054;
    font-size: 15px;
  }

  .companies-empty p {
    margin: 6px 0 0;
    font-size: 13px;
  }

  .company-error {
    margin: 16px;
    padding: 13px 14px;
    border: 1px solid #f1c5c1;
    border-radius: 8px;
    background: #fff7f6;
    color: #b42318;
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 13px;
  }

  .company-pagination {
    padding: 13px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-top: 1px solid #e6e9ee;
  }

  .company-page-info {
    color: #667085;
    font-size: 12px;
  }

  .company-page-buttons {
    display: flex;
    gap: 6px;
  }

  .company-page-btn {
    width: 34px;
    height: 34px;
    border: 1px solid #d9dee7;
    background: #fff;
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #344054;
  }

  .company-page-btn:disabled {
    opacity: .4;
    cursor: not-allowed;
  }

  .company-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(15, 23, 39, .48);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .company-modal {
    width: min(650px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    background: #fff;
    border-radius: 14px;
    box-shadow: 0 24px 60px rgba(0,0,0,.18);
  }

  .company-modal-header {
    padding: 20px 22px;
    border-bottom: 1px solid #e6e9ee;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .company-modal-title {
    margin: 0;
    font-size: 18px;
    font-weight: 750;
  }

  .company-close {
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 7px;
    background: #f2f4f7;
    color: #667085;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .company-modal-body {
    padding: 22px;
  }

  .company-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .company-field.full {
    grid-column: 1 / -1;
  }

  .company-field label {
    display: block;
    margin-bottom: 7px;
    color: #344054;
    font-size: 12px;
    font-weight: 700;
  }

  .company-input {
    height: 42px;
    padding: 0 12px;
    font-size: 13px;
  }

  .company-textarea {
    min-height: 95px;
    resize: vertical;
    padding: 11px 12px;
    font-size: 13px;
  }

  .company-modal-footer {
    padding: 16px 22px;
    border-top: 1px solid #e6e9ee;
    display: flex;
    justify-content: flex-end;
    gap: 9px;
  }

  .company-spinner {
    animation: company-spin 1s linear infinite;
  }

  @keyframes company-spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1050px) {
    .company-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 720px) {
    .companies-page {
      padding: 18px 12px;
    }

    .companies-header {
      flex-direction: column;
    }

    .companies-actions {
      width: 100%;
    }

    .companies-actions .company-btn {
      flex: 1;
    }

    .company-stats {
      grid-template-columns: 1fr;
    }

    .company-form-grid {
      grid-template-columns: 1fr;
    }

    .company-field.full {
      grid-column: auto;
    }

    .company-toolbar-right {
      width: 100%;
    }

    .company-filter {
      flex: 1;
    }
  }
`;

function getToken() {
  return localStorage.getItem("access_token") || "";
}

function getId(company) {
  return (
    company?._id ||
    company?.id ||
    company?.company_id ||
    company?.uuid ||
    company?.pk
  );
}

function getCompanyName(company) {
  return (
    company?.name ||
    company?.company_name ||
    company?.companyName ||
    "Unnamed Company"
  );
}

function getLocation(company) {
  if (company?.location) return company.location;
  if (company?.city && company?.state) {
    return `${company.city}, ${company.state}`;
  }
  return company?.city || company?.address || "—";
}

function getJobCount(company) {
  return Number(
    company?.jobs_count ??
      company?.total_jobs ??
      company?.job_count ??
      company?.jobs?.length ??
      0
  );
}

function normalizeCompanies(payload) {
  if (Array.isArray(payload)) return payload;

  if (Array.isArray(payload?.companies)) return payload.companies;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;

  if (payload?.data && Array.isArray(payload.data.companies)) {
    return payload.data.companies;
  }

  return [];
}

function getErrorMessage(payload, fallback) {
  if (!payload) return fallback;

  if (typeof payload === "string") return payload;

  return (
    payload.message ||
    payload.detail ||
    payload.error ||
    payload?.data?.message ||
    fallback
  );
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();

  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data, `Request failed with HTTP ${response.status}`)
    );
  }

  return data;
}

async function requestCompanies() {
  let lastError = null;

  for (const endpoint of COMPANY_ENDPOINTS) {
    try {
      return await apiRequest(endpoint);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to load companies.");
}

async function createCompany(payload) {
  let lastError = null;

  for (const endpoint of COMPANY_ENDPOINTS) {
    try {
      return await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to create company.");
}

async function updateCompany(id, payload) {
  let lastError = null;

  for (const base of COMPANY_ENDPOINTS) {
    try {
      return await apiRequest(`${base}${encodeURIComponent(id)}/`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    } catch (patchError) {
      lastError = patchError;

      try {
        return await apiRequest(`${base}${encodeURIComponent(id)}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } catch (putError) {
        lastError = putError;
      }
    }
  }

  throw lastError || new Error("Unable to update company.");
}

async function deleteCompany(id) {
  let lastError = null;

  for (const base of COMPANY_ENDPOINTS) {
    try {
      return await apiRequest(`${base}${encodeURIComponent(id)}/`, {
        method: "DELETE",
      });
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to delete company.");
}

function initials(name) {
  const words = String(name || "Company")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "CO";
}

function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const pageSize = 8;

  const loadCompanies = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const data = await requestCompanies();
      setCompanies(normalizeCompanies(data));
      setPage(1);
    } catch (err) {
      console.error("Companies API error:", err);
      setError(err.message || "Unable to load companies.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    const term = search.trim().toLowerCase();

    return companies.filter((company) => {
      const name = getCompanyName(company).toLowerCase();
      const industry = String(company?.industry || "").toLowerCase();
      const location = getLocation(company).toLowerCase();
      const email = String(company?.email || "").toLowerCase();
      const status = String(
        company?.status || (company?.is_active === false ? "Inactive" : "Active")
      ).toLowerCase();

      const matchesSearch =
        !term ||
        name.includes(term) ||
        industry.includes(term) ||
        location.includes(term) ||
        email.includes(term);

      const matchesStatus =
        statusFilter === "all" || status === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / pageSize)
  );

  const visibleCompanies = filteredCompanies.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const stats = useMemo(() => {
    const active = companies.filter(
      (company) =>
        String(
          company?.status ||
            (company?.is_active === false ? "Inactive" : "Active")
        ).toLowerCase() === "active"
    ).length;

    const jobs = companies.reduce(
      (sum, company) => sum + getJobCount(company),
      0
    );

    return {
      total: companies.length,
      active,
      inactive: companies.length - active,
      jobs,
    };
  }, [companies]);

  const openCreate = () => {
    setEditingCompany(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (company) => {
    setEditingCompany(company);

    setForm({
      name: getCompanyName(company) === "Unnamed Company"
        ? ""
        : getCompanyName(company),
      industry: company?.industry || "",
      size: company?.size || company?.company_size || "",
      website: company?.website || "",
      location: getLocation(company) === "—" ? "" : getLocation(company),
      address: company?.address || "",
      description: company?.description || "",
      status:
        company?.status ||
        (company?.is_active === false ? "Inactive" : "Active"),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCompany(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Company name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        company_name: form.name.trim(),
        industry: form.industry.trim(),
        size: form.size.trim(),
        website: form.website.trim(),
        location: form.location.trim(),
        address: form.address.trim(),
        description: form.description.trim(),
        status: form.status,
        is_active: form.status === "Active",
      };

      if (editingCompany) {
        const id = getId(editingCompany);

        if (!id) {
          throw new Error("This company does not have a valid ID.");
        }

        await updateCompany(id, payload);
      } else {
        await createCompany(payload);
      }

      await loadCompanies(true);
      closeModal();
    } catch (err) {
      console.error("Company save error:", err);
      setError(err.message || "Unable to save company.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    const id = getId(company);

    if (!id) {
      setError("This company does not have a valid ID.");
      return;
    }

    const name = getCompanyName(company);

    if (
      !window.confirm(
        `Delete "${name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await deleteCompany(id);

      setCompanies((current) =>
        current.filter((item) => String(getId(item)) !== String(id))
      );
    } catch (err) {
      console.error("Company delete error:", err);
      setError(err.message || "Unable to delete company.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <style>{styles}</style>

      <div className="companies-page">
        <div className="companies-container">
          <header className="companies-header">
            <div className="companies-title-wrap">
              <div className="companies-title-icon">
                <Building2 size={23} />
              </div>

              <div>
                <h1 className="companies-title">Companies</h1>
                <p className="companies-subtitle">
                  Manage companies registered on the AI Resume Screening Portal.
                </p>
              </div>
            </div>

            <div className="companies-actions">
              <button
                className="company-btn"
                onClick={() => loadCompanies(true)}
                disabled={refreshing}
              >
                {refreshing ? (
                  <Loader2 size={16} className="company-spinner" />
                ) : (
                  <RefreshCw size={16} />
                )}
                Refresh
              </button>

              <button
                className="company-btn company-btn-primary"
                onClick={openCreate}
              >
                <Plus size={17} />
                Add Company
              </button>
            </div>
          </header>

          <section className="company-stats">
            <div className="company-stat">
              <div className="company-stat-icon">
                <Building2 size={20} />
              </div>
              <div>
                <div className="company-stat-value">{stats.total}</div>
                <div className="company-stat-label">Total Companies</div>
              </div>
            </div>

            <div className="company-stat">
              <div className="company-stat-icon">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <div className="company-stat-value">{stats.active}</div>
                <div className="company-stat-label">Active Companies</div>
              </div>
            </div>

            <div className="company-stat">
              <div className="company-stat-icon">
                <XCircle size={20} />
              </div>
              <div>
                <div className="company-stat-value">{stats.inactive}</div>
                <div className="company-stat-label">Inactive Companies</div>
              </div>
            </div>

            <div className="company-stat">
              <div className="company-stat-icon">
                <BriefcaseBusiness size={20} />
              </div>
              <div>
                <div className="company-stat-value">{stats.jobs}</div>
                <div className="company-stat-label">Company Jobs</div>
              </div>
            </div>
          </section>

          <section className="companies-card">
            <div className="companies-toolbar">
              <div className="company-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search companies, industry, location..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="company-toolbar-right">
                <select
                  className="company-filter"
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="company-error">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="companies-loading">
                <Loader2 size={28} className="company-spinner" />
                <div style={{ marginTop: 10 }}>Loading companies...</div>
              </div>
            ) : visibleCompanies.length === 0 ? (
              <div className="companies-empty">
                <div className="company-empty-icon">
                  <Building2 size={24} />
                </div>
                <h3>No companies found</h3>
                <p>
                  {search || statusFilter !== "all"
                    ? "Try changing your search or filter."
                    : "There are no companies registered yet."}
                </p>
              </div>
            ) : (
              <>
                <div className="company-table-wrap">
                  <table className="company-table">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Industry</th>
                        <th>Location</th>
                        <th>Jobs</th>
                        <th>Status</th>
                        <th>Website</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleCompanies.map((company, index) => {
                        const id = getId(company) || `company-${index}`;
                        const name = getCompanyName(company);
                        const status =
                          company?.status ||
                          (company?.is_active === false
                            ? "Inactive"
                            : "Active");

                        const website = company?.website || "";

                        return (
                          <tr key={String(id)}>
                            <td>
                              <div className="company-name-cell">
                                <div className="company-avatar">
                                  {initials(name)}
                                </div>

                                <div>
                                  <div className="company-name">{name}</div>

                                  {company?.email && (
                                    <div className="company-secondary">
                                      {company.email}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td>{company?.industry || "—"}</td>

                            <td>
                              <span className="company-location">
                                <MapPin size={14} />
                                {getLocation(company)}
                              </span>
                            </td>

                            <td>
                              <span className="company-job-count">
                                {getJobCount(company)}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`company-status ${
                                  String(status).toLowerCase() === "active"
                                    ? "active"
                                    : "inactive"
                                }`}
                              >
                                {String(status).toLowerCase() === "active" ? (
                                  <CheckCircle2 size={13} />
                                ) : (
                                  <XCircle size={13} />
                                )}
                                {status}
                              </span>
                            </td>

                            <td>
                              {website ? (
                                <a
                                  href={
                                    website.startsWith("http")
                                      ? website
                                      : `https://${website}`
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                  className="company-btn company-btn-small"
                                  style={{ textDecoration: "none" }}
                                >
                                  <Globe2 size={14} />
                                  Visit
                                  <ExternalLink size={12} />
                                </a>
                              ) : (
                                <span style={{ color: "#98a2b3" }}>—</span>
                              )}
                            </td>

                            <td>
                              <div className="company-actions-cell">
                                <button
                                  className="company-icon-btn"
                                  title="Edit company"
                                  onClick={() => openEdit(company)}
                                >
                                  <Pencil size={15} />
                                </button>

                                <button
                                  className="company-icon-btn delete"
                                  title="Delete company"
                                  onClick={() => handleDelete(company)}
                                  disabled={deletingId === id}
                                >
                                  {deletingId === id ? (
                                    <Loader2
                                      size={15}
                                      className="company-spinner"
                                    />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="company-pagination">
                  <div className="company-page-info">
                    Showing{" "}
                    <strong>
                      {(page - 1) * pageSize + 1}
                    </strong>{" "}
                    to{" "}
                    <strong>
                      {Math.min(page * pageSize, filteredCompanies.length)}
                    </strong>{" "}
                    of <strong>{filteredCompanies.length}</strong> companies
                  </div>

                  <div className="company-page-buttons">
                    <button
                      className="company-page-btn"
                      disabled={page === 1}
                      onClick={() => setPage((current) => current - 1)}
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <button
                      className="company-page-btn"
                      disabled={page >= totalPages}
                      onClick={() => setPage((current) => current + 1)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {modalOpen && (
        <div
          className="company-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="company-modal">
            <div className="company-modal-header">
              <h2 className="company-modal-title">
                {editingCompany ? "Edit Company" : "Add Company"}
              </h2>

              <button
                className="company-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="company-modal-body">
                <div className="company-form-grid">
                  <div className="company-field">
                    <label>Company Name *</label>
                    <input
                      className="company-input"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Tech Solutions Pvt Ltd"
                      required
                    />
                  </div>

                  <div className="company-field">
                    <label>Industry</label>
                    <input
                      className="company-input"
                      name="industry"
                      value={form.industry}
                      onChange={handleChange}
                      placeholder="e.g. Information Technology"
                    />
                  </div>

                  <div className="company-field">
                    <label>Company Size</label>
                    <input
                      className="company-input"
                      name="size"
                      value={form.size}
                      onChange={handleChange}
                      placeholder="e.g. 51-200"
                    />
                  </div>

                  <div className="company-field">
                    <label>Location</label>
                    <input
                      className="company-input"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="e.g. Surat, Gujarat"
                    />
                  </div>

                  <div className="company-field">
                    <label>Website</label>
                    <input
                      className="company-input"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                    />
                  </div>

                  <div className="company-field">
                    <label>Status</label>
                    <select
                      className="company-input"
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="company-field full">
                    <label>Address</label>
                    <input
                      className="company-input"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Full company address"
                    />
                  </div>

                  <div className="company-field full">
                    <label>Description</label>
                    <textarea
                      className="company-textarea"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Short description about the company..."
                    />
                  </div>
                </div>
              </div>

              <div className="company-modal-footer">
                <button
                  type="button"
                  className="company-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="company-btn company-btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="company-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingCompany ? (
                        <Pencil size={15} />
                      ) : (
                        <Plus size={16} />
                      )}
                      {editingCompany ? "Update Company" : "Create Company"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Companies;
