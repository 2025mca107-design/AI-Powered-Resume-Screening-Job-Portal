import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  FileBarChart,
  FileText,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Reports = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [period, setPeriod] = useState("all");
  const [reportType, setReportType] = useState("overview");

  const token = localStorage.getItem("access_token");

  const getHeaders = useCallback(() => {
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }, [token]);

  const normalizeList = (data, keys = []) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    for (const key of keys) {
      if (Array.isArray(data?.[key])) {
        return data[key];
      }
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  const getId = (item) =>
    item?.id ||
    item?._id ||
    item?.user_id ||
    item?.job_id ||
    item?.application_id;

  const getDate = (item) =>
    item?.created_at ||
    item?.createdAt ||
    item?.posted_at ||
    item?.date_posted ||
    item?.applied_at ||
    item?.application_date ||
    item?.updated_at ||
    null;

  const getJobStatus = (job) => {
    if (job?.is_active === false) {
      return "closed";
    }

    return String(
      job?.status ||
        job?.job_status ||
        "active"
    ).toLowerCase();
  };

  const getApplicationStatus = (application) =>
    String(
      application?.status ||
        application?.application_status ||
        "pending"
    ).toLowerCase();

  const getApplicationScore = (application) => {
    const score =
      application?.match_score ??
      application?.ai_match_score ??
      application?.score ??
      application?.resume_score ??
      0;

    const numericScore = Number(score);

    return Number.isFinite(numericScore)
      ? numericScore
      : 0;
  };

  const isWithinPeriod = (dateValue, selectedPeriod) => {
    if (selectedPeriod === "all") {
      return true;
    }

    if (!dateValue) {
      return true;
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return true;
    }

    const now = new Date();

    const days =
      selectedPeriod === "7"
        ? 7
        : selectedPeriod === "30"
        ? 30
        : 90;

    const startDate = new Date(now);

    startDate.setDate(
      startDate.getDate() - days
    );

    return date >= startDate && date <= now;
  };

  const fetchEndpoint = async (
    endpoints,
    keys = []
  ) => {
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(
          `${API_BASE}${endpoint}`,
          {
            method: "GET",
            headers: getHeaders(),
          }
        );

        if (!response.ok) {
          lastError = new Error(
            `${endpoint} returned ${response.status}`
          );
          continue;
        }

        const data = await response.json();

        return normalizeList(data, keys);
      } catch (err) {
        lastError = err;
      }
    }

    if (lastError) {
      throw lastError;
    }

    return [];
  };

  const loadReports = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const [
          jobsData,
          applicationsData,
          usersData,
          companiesData,
        ] = await Promise.allSettled([
          fetchEndpoint(
            [
              "/api/admin/jobs/",
              "/api/jobs/",
              "/api/recruiters/jobs/",
            ],
            ["jobs"]
          ),

          fetchEndpoint(
            [
              "/api/admin/applications/",
              "/api/applications/",
              "/api/recruiters/applications/",
            ],
            ["applications"]
          ),

          fetchEndpoint(
            [
              "/api/admin/users/",
              "/api/users/",
            ],
            ["users"]
          ),

          fetchEndpoint(
            [
              "/api/admin/companies/",
              "/api/companies/",
            ],
            ["companies"]
          ),
        ]);

        setJobs(
          jobsData.status === "fulfilled"
            ? jobsData.value
            : []
        );

        setApplications(
          applicationsData.status ===
            "fulfilled"
            ? applicationsData.value
            : []
        );

        setUsers(
          usersData.status === "fulfilled"
            ? usersData.value
            : []
        );

        setCompanies(
          companiesData.status ===
            "fulfilled"
            ? companiesData.value
            : []
        );

        const allFailed = [
          jobsData,
          applicationsData,
          usersData,
          companiesData,
        ].every(
          (result) =>
            result.status === "rejected"
        );

        if (allFailed) {
          setError(
            "Unable to load report data. Please make sure the Django server is running."
          );
        }
      } catch (err) {
        console.error(
          "Reports loading error:",
          err
        );

        setError(
          "Unable to load report data."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getHeaders]
  );

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) =>
      isWithinPeriod(
        getDate(job),
        period
      )
    );
  }, [jobs, period]);

  const filteredApplications = useMemo(() => {
    return applications.filter(
      (application) =>
        isWithinPeriod(
          getDate(application),
          period
        )
    );
  }, [applications, period]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      isWithinPeriod(
        getDate(user),
        period
      )
    );
  }, [users, period]);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) =>
      isWithinPeriod(
        getDate(company),
        period
      )
    );
  }, [companies, period]);

  const stats = useMemo(() => {
    const activeJobs = filteredJobs.filter(
      (job) => {
        const status = getJobStatus(job);

        return (
          status === "active" ||
          status === "open" ||
          status === "published"
        );
      }
    ).length;

    const closedJobs = filteredJobs.filter(
      (job) => {
        const status = getJobStatus(job);

        return (
          status === "closed" ||
          status === "inactive" ||
          status === "expired"
        );
      }
    ).length;

    const pendingApplications =
      filteredApplications.filter(
        (application) => {
          const status =
            getApplicationStatus(
              application
            );

          return (
            status === "pending" ||
            status === "applied" ||
            status === "under_review" ||
            status === "under review"
          );
        }
      ).length;

    const shortlistedApplications =
      filteredApplications.filter(
        (application) => {
          const status =
            getApplicationStatus(
              application
            );

          return (
            status === "shortlisted" ||
            status === "shortlist"
          );
        }
      ).length;

    const hiredApplications =
      filteredApplications.filter(
        (application) => {
          const status =
            getApplicationStatus(
              application
            );

          return status === "hired";
        }
      ).length;

    const rejectedApplications =
      filteredApplications.filter(
        (application) => {
          const status =
            getApplicationStatus(
              application
            );

          return (
            status === "rejected" ||
            status === "declined"
          );
        }
      ).length;

    const totalScore =
      filteredApplications.reduce(
        (sum, application) =>
          sum +
          getApplicationScore(
            application
          ),
        0
      );

    const averageMatch =
      filteredApplications.length > 0
        ? Math.round(
            totalScore /
              filteredApplications.length
          )
        : 0;

    return {
      jobs: filteredJobs.length,
      activeJobs,
      closedJobs,
      applications:
        filteredApplications.length,
      pendingApplications,
      shortlistedApplications,
      hiredApplications,
      rejectedApplications,
      users: filteredUsers.length,
      companies: filteredCompanies.length,
      averageMatch,
    };
  }, [
    filteredJobs,
    filteredApplications,
    filteredUsers,
    filteredCompanies,
  ]);

  const monthlyData = useMemo(() => {
    const months = [];

    for (let index = 5; index >= 0; index -= 1) {
      const date = new Date();

      date.setMonth(
        date.getMonth() - index
      );

      months.push({
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`,
        label: date.toLocaleDateString(
          "en-IN",
          {
            month: "short",
          }
        ),
        jobs: 0,
        applications: 0,
        users: 0,
      });
    }

    jobs.forEach((job) => {
      const dateValue = getDate(job);

      if (!dateValue) return;

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const month = months.find(
        (item) => item.key === key
      );

      if (month) {
        month.jobs += 1;
      }
    });

    applications.forEach(
      (application) => {
        const dateValue =
          getDate(application);

        if (!dateValue) return;

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
          return;
        }

        const key = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;

        const month = months.find(
          (item) => item.key === key
        );

        if (month) {
          month.applications += 1;
        }
      }
    );

    users.forEach((user) => {
      const dateValue = getDate(user);

      if (!dateValue) return;

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const month = months.find(
        (item) => item.key === key
      );

      if (month) {
        month.users += 1;
      }
    });

    return months;
  }, [jobs, applications, users]);

  const maxChartValue = useMemo(() => {
    const values = monthlyData.flatMap(
      (item) => [
        item.jobs,
        item.applications,
        item.users,
      ]
    );

    return Math.max(
      1,
      ...values
    );
  }, [monthlyData]);

  const applicationBreakdown = useMemo(() => {
    const statuses = {
      Pending: 0,
      Shortlisted: 0,
      Hired: 0,
      Rejected: 0,
    };

    filteredApplications.forEach(
      (application) => {
        const status =
          getApplicationStatus(
            application
          );

        if (
          status === "shortlisted" ||
          status === "shortlist"
        ) {
          statuses.Shortlisted += 1;
        } else if (status === "hired") {
          statuses.Hired += 1;
        } else if (
          status === "rejected" ||
          status === "declined"
        ) {
          statuses.Rejected += 1;
        } else {
          statuses.Pending += 1;
        }
      }
    );

    return statuses;
  }, [filteredApplications]);

  const jobTypeBreakdown = useMemo(() => {
    const result = {};

    filteredJobs.forEach((job) => {
      const type =
        job?.job_type ||
        job?.employment_type ||
        job?.type ||
        "Other";

      result[type] =
        (result[type] || 0) + 1;
    });

    return Object.entries(result)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [filteredJobs]);

  const recentActivity = useMemo(() => {
    const activity = [];

    jobs.forEach((job) => {
      activity.push({
        id: `job-${getId(job)}`,
        type: "Job Posted",
        title:
          job?.title ||
          job?.job_title ||
          job?.name ||
          "New job",
        date: getDate(job),
        icon: BriefcaseBusiness,
      });
    });

    applications.forEach(
      (application) => {
        activity.push({
          id: `application-${getId(
            application
          )}`,
          type: "Application Received",
          title:
            application?.candidate_name ||
            application?.user_name ||
            application?.job_title ||
            "New application",
          date: getDate(application),
          icon: FileText,
        });
      }
    );

    users.forEach((user) => {
      activity.push({
        id: `user-${getId(user)}`,
        type: "User Registered",
        title:
          user?.name ||
          user?.username ||
          user?.email ||
          "New user",
        date: getDate(user),
        icon: Users,
      });
    });

    return activity
      .filter((item) => item.date)
      .sort(
        (a, b) =>
          new Date(b.date) -
          new Date(a.date)
      )
      .slice(0, 6);
  }, [jobs, applications, users]);

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatNumber = (value) =>
    new Intl.NumberFormat("en-IN").format(
      Number(value) || 0
    );

  const getPeriodLabel = () => {
    if (period === "7") {
      return "Last 7 Days";
    }

    if (period === "30") {
      return "Last 30 Days";
    }

    if (period === "90") {
      return "Last 90 Days";
    }

    return "All Time";
  };

  const exportCSV = () => {
    let headers = [];
    let rows = [];
    let fileName = "admin-report.csv";

    if (reportType === "jobs") {
      headers = [
        "Job Title",
        "Company",
        "Location",
        "Job Type",
        "Status",
        "Applications",
        "Posted Date",
      ];

      rows = filteredJobs.map((job) => [
        job?.title ||
          job?.job_title ||
          job?.name ||
          "",
        typeof job?.company === "string"
          ? job.company
          : job?.company?.name ||
            job?.company_name ||
            "",
        job?.location ||
          job?.city ||
          "",
        job?.job_type ||
          job?.employment_type ||
          job?.type ||
          "",
        getJobStatus(job),
        job?.applications_count ??
          job?.application_count ??
          job?.total_applications ??
          0,
        formatDate(getDate(job)),
      ]);

      fileName = "jobs-report.csv";
    } else if (
      reportType === "applications"
    ) {
      headers = [
        "Candidate",
        "Job",
        "Status",
        "Match Score",
        "Applied Date",
      ];

      rows = filteredApplications.map(
        (application) => [
          application?.candidate_name ||
            application?.user_name ||
            application?.name ||
            "",
          application?.job_title ||
            application?.job?.title ||
            "",
          getApplicationStatus(
            application
          ),
          getApplicationScore(
            application
          ),
          formatDate(
            getDate(application)
          ),
        ]
      );

      fileName = "applications-report.csv";
    } else {
      headers = [
        "Report",
        "Value",
      ];

      rows = [
        ["Total Jobs", stats.jobs],
        ["Active Jobs", stats.activeJobs],
        ["Closed Jobs", stats.closedJobs],
        [
          "Total Applications",
          stats.applications,
        ],
        [
          "Pending Applications",
          stats.pendingApplications,
        ],
        [
          "Shortlisted Applications",
          stats.shortlistedApplications,
        ],
        [
          "Hired Applications",
          stats.hiredApplications,
        ],
        [
          "Rejected Applications",
          stats.rejectedApplications,
        ],
        ["Total Users", stats.users],
        [
          "Total Companies",
          stats.companies,
        ],
        [
          "Average Match Score",
          `${stats.averageMatch}%`,
        ],
      ];

      fileName = "portal-overview-report.csv";
    }

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => {
            const text = String(
              value ?? ""
            );

            return `"${text.replaceAll(
              '"',
              '""'
            )}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-reports-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-reports-page {
          min-height: calc(100vh - 70px);
          padding: 30px;
          background: #f6f7f9;
          color: #111827;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .reports-container {
          max-width: 1500px;
          margin: 0 auto;
        }

        .page-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .page-heading h1 {
          margin: 0;
          color: #111827;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .page-heading p {
          margin: 8px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .select-control {
          height: 40px;
          min-width: 145px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          outline: none;
          background: #ffffff;
          color: #374151;
          cursor: pointer;
          font-size: 13px;
        }

        .select-control:focus {
          border-color: #6b7280;
        }

        .action-button {
          height: 40px;
          padding: 0 14px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          color: #111827;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 650;
          transition: 0.2s ease;
        }

        .action-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .action-button.primary {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .action-button.primary:hover {
          background: #1f2937;
        }

        .action-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error-box {
          margin-bottom: 18px;
          padding: 13px 15px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #991b1b;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .summary-card {
          padding: 17px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
        }

        .summary-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .summary-icon {
          width: 39px;
          height: 39px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #111827;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .summary-change {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          color: #166534;
          font-size: 10px;
          font-weight: 700;
        }

        .summary-value {
          margin-top: 13px;
          color: #111827;
          font-size: 25px;
          line-height: 1;
          font-weight: 750;
        }

        .summary-label {
          margin-top: 7px;
          color: #6b7280;
          font-size: 12px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.7fr) minmax(300px, 0.9fr);
          gap: 18px;
          margin-bottom: 18px;
        }

        .card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .card-header {
          min-height: 62px;
          padding: 15px 17px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .card-title-wrap h2 {
          margin: 0;
          color: #111827;
          font-size: 14px;
          font-weight: 700;
        }

        .card-title-wrap p {
          margin: 4px 0 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .card-icon {
          width: 34px;
          height: 34px;
          border-radius: 7px;
          background: #f3f4f6;
          color: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chart {
          min-height: 315px;
          padding: 22px 20px 15px;
          display: flex;
          align-items: flex-end;
          gap: 16px;
        }

        .chart-column {
          min-width: 0;
          flex: 1;
          height: 245px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          gap: 8px;
        }

        .chart-bars {
          height: 205px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 4px;
        }

        .bar {
          width: 14px;
          min-height: 3px;
          border-radius: 3px 3px 0 0;
          background: #111827;
          transition: height 0.3s ease;
        }

        .bar.application {
          background: #6b7280;
        }

        .bar.user {
          background: #d1d5db;
        }

        .chart-label {
          color: #9ca3af;
          text-align: center;
          font-size: 10px;
          font-weight: 600;
        }

        .chart-legend {
          padding: 0 20px 18px;
          display: flex;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
        }

        .legend-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
          font-size: 11px;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 2px;
          background: #111827;
        }

        .legend-dot.application {
          background: #6b7280;
        }

        .legend-dot.user {
          background: #d1d5db;
        }

        .breakdown-list {
          padding: 7px 17px 17px;
        }

        .breakdown-row {
          padding: 13px 0;
          border-bottom: 1px solid #f0f1f3;
        }

        .breakdown-row:last-child {
          border-bottom: none;
        }

        .breakdown-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 7px;
        }

        .breakdown-name {
          color: #374151;
          font-size: 12px;
          font-weight: 600;
        }

        .breakdown-number {
          color: #111827;
          font-size: 12px;
          font-weight: 700;
        }

        .progress-track {
          height: 6px;
          overflow: hidden;
          border-radius: 999px;
          background: #f3f4f6;
        }

        .progress-fill {
          height: 100%;
          border-radius: inherit;
          background: #111827;
          transition: width 0.3s ease;
        }

        .activity-card {
          margin-bottom: 18px;
        }

        .activity-list {
          padding: 4px 17px;
        }

        .activity-item {
          min-height: 67px;
          padding: 11px 0;
          border-bottom: 1px solid #f0f1f3;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .activity-item:last-child {
          border-bottom: none;
        }

        .activity-icon {
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          border-radius: 7px;
          background: #f3f4f6;
          color: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .activity-content {
          min-width: 0;
          flex: 1;
        }

        .activity-type {
          color: #9ca3af;
          font-size: 10px;
          font-weight: 650;
          text-transform: uppercase;
          letter-spacing: 0.35px;
        }

        .activity-title {
          margin-top: 3px;
          overflow: hidden;
          color: #374151;
          font-size: 12px;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .activity-date {
          color: #9ca3af;
          white-space: nowrap;
          font-size: 10px;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
        }

        .metric-card {
          padding: 16px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
        }

        .metric-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .metric-title {
          color: #6b7280;
          font-size: 11px;
          font-weight: 600;
        }

        .metric-icon {
          width: 30px;
          height: 30px;
          border-radius: 6px;
          background: #f3f4f6;
          color: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .metric-value {
          margin-top: 12px;
          color: #111827;
          font-size: 22px;
          font-weight: 750;
        }

        .metric-note {
          margin-top: 5px;
          color: #9ca3af;
          font-size: 10px;
        }

        .report-selector {
          margin-bottom: 18px;
          padding: 14px 16px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .selector-title {
          color: #374151;
          font-size: 12px;
          font-weight: 650;
        }

        .selector-tabs {
          display: flex;
          align-items: center;
          gap: 5px;
          flex-wrap: wrap;
        }

        .selector-tab {
          height: 33px;
          padding: 0 11px;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: #ffffff;
          color: #6b7280;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
        }

        .selector-tab:hover {
          background: #f9fafb;
        }

        .selector-tab.active {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .loading-state {
          padding: 55px 20px;
          color: #9ca3af;
          text-align: center;
          font-size: 13px;
        }

        .empty-state {
          padding: 45px 20px;
          color: #9ca3af;
          text-align: center;
          font-size: 12px;
        }

        .spinner {
          animation: reportSpin 0.9s linear infinite;
        }

        @keyframes reportSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1200px) {
          .summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .metrics-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .content-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 850px) {
          .admin-reports-page {
            padding: 24px;
          }

          .page-header {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions .select-control,
          .header-actions .action-button {
            flex: 1;
          }

          .report-selector {
            align-items: flex-start;
            flex-direction: column;
          }

          .selector-tabs {
            width: 100%;
          }
        }

        @media (max-width: 600px) {
          .admin-reports-page {
            padding: 18px;
          }

          .page-heading h1 {
            font-size: 23px;
          }

          .header-actions {
            align-items: stretch;
            flex-direction: column;
          }

          .header-actions .select-control,
          .header-actions .action-button {
            width: 100%;
          }

          .summary-grid {
            grid-template-columns: 1fr;
          }

          .metrics-grid {
            grid-template-columns: 1fr;
          }

          .chart {
            gap: 7px;
            padding-left: 10px;
            padding-right: 10px;
          }

          .chart-bars {
            gap: 2px;
          }

          .bar {
            width: 8px;
          }

          .chart-legend {
            padding-left: 12px;
            padding-right: 12px;
          }

          .activity-date {
            display: none;
          }
        }
      `}</style>

      <div className="reports-container">
        <div className="page-header">
          <div className="page-heading">
            <h1>Reports</h1>
            <p>
              Monitor portal activity,
              recruitment performance, and
              application statistics.
            </p>
          </div>

          <div className="header-actions">
            <select
              className="select-control"
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
            >
              <option value="all">
                All Time
              </option>
              <option value="7">
                Last 7 Days
              </option>
              <option value="30">
                Last 30 Days
              </option>
              <option value="90">
                Last 90 Days
              </option>
            </select>

            <button
              type="button"
              className="action-button"
              onClick={() =>
                loadReports(true)
              }
              disabled={refreshing}
            >
              <RefreshCw
                size={15}
                className={
                  refreshing
                    ? "spinner"
                    : ""
                }
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>

            <button
              type="button"
              className="action-button primary"
              onClick={exportCSV}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="error-box">
            <XCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-top">
              <div className="summary-icon">
                <BriefcaseBusiness
                  size={19}
                />
              </div>

              <span className="summary-change">
                <ArrowUp size={11} />
                Activity
              </span>
            </div>

            <div className="summary-value">
              {loading
                ? "—"
                : formatNumber(
                    stats.jobs
                  )}
            </div>

            <div className="summary-label">
              Total Jobs
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <div className="summary-icon">
                <FileText size={19} />
              </div>

              <span className="summary-change">
                <TrendingUp size={11} />
                Portal
              </span>
            </div>

            <div className="summary-value">
              {loading
                ? "—"
                : formatNumber(
                    stats.applications
                  )}
            </div>

            <div className="summary-label">
              Applications
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <div className="summary-icon">
                <Users size={19} />
              </div>

              <span className="summary-change">
                <ArrowUp size={11} />
                Users
              </span>
            </div>

            <div className="summary-value">
              {loading
                ? "—"
                : formatNumber(
                    stats.users
                  )}
            </div>

            <div className="summary-label">
              Registered Users
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-top">
              <div className="summary-icon">
                <Building2 size={19} />
              </div>

              <span className="summary-change">
                <Activity size={11} />
                Active
              </span>
            </div>

            <div className="summary-value">
              {loading
                ? "—"
                : formatNumber(
                    stats.companies
                  )}
            </div>

            <div className="summary-label">
              Companies
            </div>
          </div>
        </div>

        <div className="report-selector">
          <div className="selector-title">
            Report Type
          </div>

          <div className="selector-tabs">
            <button
              type="button"
              className={`selector-tab ${
                reportType === "overview"
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setReportType("overview")
              }
            >
              Overview
            </button>

            <button
              type="button"
              className={`selector-tab ${
                reportType === "jobs"
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setReportType("jobs")
              }
            >
              Jobs
            </button>

            <button
              type="button"
              className={`selector-tab ${
                reportType ===
                "applications"
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setReportType(
                  "applications"
                )
              }
            >
              Applications
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card">
            <div className="loading-state">
              Loading report data...
            </div>
          </div>
        ) : (
          <>
            <div className="content-grid">
              <div className="card">
                <div className="card-header">
                  <div className="card-title-wrap">
                    <h2>
                      Portal Activity
                    </h2>

                    <p>
                      Monthly jobs,
                      applications and
                      user registrations
                    </p>
                  </div>

                  <div className="card-icon">
                    <BarChart3 size={17} />
                  </div>
                </div>

                {monthlyData.length ===
                0 ? (
                  <div className="empty-state">
                    No activity data
                    available.
                  </div>
                ) : (
                  <>
                    <div className="chart">
                      {monthlyData.map(
                        (item) => (
                          <div
                            className="chart-column"
                            key={item.key}
                          >
                            <div className="chart-bars">
                              <div
                                className="bar"
                                title={`Jobs: ${item.jobs}`}
                                style={{
                                  height: `${Math.max(
                                    3,
                                    (item.jobs /
                                      maxChartValue) *
                                      100
                                  )}%`,
                                }}
                              />

                              <div
                                className="bar application"
                                title={`Applications: ${item.applications}`}
                                style={{
                                  height: `${Math.max(
                                    3,
                                    (item.applications /
                                      maxChartValue) *
                                      100
                                  )}%`,
                                }}
                              />

                              <div
                                className="bar user"
                                title={`Users: ${item.users}`}
                                style={{
                                  height: `${Math.max(
                                    3,
                                    (item.users /
                                      maxChartValue) *
                                      100
                                  )}%`,
                                }}
                              />
                            </div>

                            <div className="chart-label">
                              {item.label}
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    <div className="chart-legend">
                      <div className="legend-item">
                        <span className="legend-dot" />
                        Jobs
                      </div>

                      <div className="legend-item">
                        <span className="legend-dot application" />
                        Applications
                      </div>

                      <div className="legend-item">
                        <span className="legend-dot user" />
                        Users
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title-wrap">
                    <h2>
                      Application Status
                    </h2>

                    <p>
                      Current application
                      distribution
                    </p>
                  </div>

                  <div className="card-icon">
                    <FileBarChart
                      size={17}
                    />
                  </div>
                </div>

                <div className="breakdown-list">
                  {Object.entries(
                    applicationBreakdown
                  ).map(
                    ([label, value]) => {
                      const total =
                        filteredApplications.length ||
                        1;

                      const percentage =
                        Math.round(
                          (value / total) *
                            100
                        );

                      return (
                        <div
                          className="breakdown-row"
                          key={label}
                        >
                          <div className="breakdown-top">
                            <span className="breakdown-name">
                              {label}
                            </span>

                            <span className="breakdown-number">
                              {formatNumber(
                                value
                              )}
                            </span>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            <div className="content-grid">
              <div className="card">
                <div className="card-header">
                  <div className="card-title-wrap">
                    <h2>
                      Job Type Distribution
                    </h2>

                    <p>
                      Jobs grouped by
                      employment type
                    </p>
                  </div>

                  <div className="card-icon">
                    <BriefcaseBusiness
                      size={17}
                    />
                  </div>
                </div>

                <div className="breakdown-list">
                  {jobTypeBreakdown.length ===
                  0 ? (
                    <div className="empty-state">
                      No job type data
                      available.
                    </div>
                  ) : (
                    jobTypeBreakdown.map(
                      ([type, value]) => {
                        const total =
                          filteredJobs.length ||
                          1;

                        const percentage =
                          Math.round(
                            (value /
                              total) *
                              100
                          );

                        return (
                          <div
                            className="breakdown-row"
                            key={type}
                          >
                            <div className="breakdown-top">
                              <span className="breakdown-name">
                                {type}
                              </span>

                              <span className="breakdown-number">
                                {formatNumber(
                                  value
                                )}
                              </span>
                            </div>

                            <div className="progress-track">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        );
                      }
                    )
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title-wrap">
                    <h2>
                      Recent Activity
                    </h2>

                    <p>
                      Latest portal
                      activities
                    </p>
                  </div>

                  <div className="card-icon">
                    <Activity size={17} />
                  </div>
                </div>

                <div className="activity-list">
                  {recentActivity.length ===
                  0 ? (
                    <div className="empty-state">
                      No recent activity
                      available.
                    </div>
                  ) : (
                    recentActivity.map(
                      (item, index) => {
                        const Icon =
                          item.icon;

                        return (
                          <div
                            className="activity-item"
                            key={
                              item.id ||
                              index
                            }
                          >
                            <div className="activity-icon">
                              <Icon
                                size={15}
                              />
                            </div>

                            <div className="activity-content">
                              <div className="activity-type">
                                {item.type}
                              </div>

                              <div className="activity-title">
                                {item.title}
                              </div>
                            </div>

                            <div className="activity-date">
                              {formatDate(
                                item.date
                              )}
                            </div>
                          </div>
                        );
                      }
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">
                    Active Jobs
                  </span>

                  <div className="metric-icon">
                    <CheckCircle2
                      size={15}
                    />
                  </div>
                </div>

                <div className="metric-value">
                  {formatNumber(
                    stats.activeJobs
                  )}
                </div>

                <div className="metric-note">
                  Currently active
                  postings
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">
                    Pending Applications
                  </span>

                  <div className="metric-icon">
                    <Clock3 size={15} />
                  </div>
                </div>

                <div className="metric-value">
                  {formatNumber(
                    stats.pendingApplications
                  )}
                </div>

                <div className="metric-note">
                  Awaiting review
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">
                    Shortlisted
                  </span>

                  <div className="metric-icon">
                    <Users size={15} />
                  </div>
                </div>

                <div className="metric-value">
                  {formatNumber(
                    stats.shortlistedApplications
                  )}
                </div>

                <div className="metric-note">
                  Candidates
                  shortlisted
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">
                    Average Match
                  </span>

                  <div className="metric-icon">
                    <TrendingUp
                      size={15}
                    />
                  </div>
                </div>

                <div className="metric-value">
                  {stats.averageMatch}%
                </div>

                <div className="metric-note">
                  Application match
                  score
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;