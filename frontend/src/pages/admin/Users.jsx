import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  MoreVertical,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserRound,
  UserX,
  Users as UsersLucide,
  X,
  XCircle,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const ITEMS_PER_PAGE = 8;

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

  const normalizeList = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.results)) {
      return data.results;
    }

    if (Array.isArray(data?.users)) {
      return data.users;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  const getUserId = (user) =>
    user?.id ||
    user?._id ||
    user?.user_id ||
    user?.uid;

  const getUserName = (user) => {
    if (user?.name) {
      return user.name;
    }

    if (
      user?.first_name ||
      user?.last_name
    ) {
      return `${user?.first_name || ""} ${
        user?.last_name || ""
      }`.trim();
    }

    if (user?.full_name) {
      return user.full_name;
    }

    if (user?.username) {
      return user.username;
    }

    return "Unknown User";
  };

  const getEmail = (user) =>
    user?.email ||
    user?.email_address ||
    "No email";

  const getPhone = (user) =>
    user?.phone ||
    user?.phone_number ||
    user?.mobile ||
    "Not provided";

  const getRole = (user) => {
    const role = String(
      user?.role ||
        user?.user_role ||
        user?.account_type ||
        user?.type ||
        ""
    ).toLowerCase();

    if (
      role.includes("admin") ||
      user?.is_staff ||
      user?.is_superuser
    ) {
      return "admin";
    }

    if (role.includes("recruit")) {
      return "recruiter";
    }

    if (
      role.includes("job") ||
      role.includes("seeker") ||
      role.includes("candidate")
    ) {
      return "job_seeker";
    }

    return role || "job_seeker";
  };

  const getStatus = (user) => {
    if (
      user?.is_active === false ||
      user?.active === false
    ) {
      return "inactive";
    }

    const status = String(
      user?.status ||
        user?.account_status ||
        "active"
    ).toLowerCase();

    if (
      status === "blocked" ||
      status === "suspended" ||
      status === "inactive" ||
      status === "disabled"
    ) {
      return "inactive";
    }

    return "active";
  };

  const getJoinedDate = (user) =>
    user?.created_at ||
    user?.createdAt ||
    user?.date_joined ||
    user?.registered_at ||
    null;

  const formatDate = (value) => {
    if (!value) {
      return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatRole = (role) => {
    if (role === "job_seeker") {
      return "Job Seeker";
    }

    if (role === "recruiter") {
      return "Recruiter";
    }

    if (role === "admin") {
      return "Admin";
    }

    return role
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

  const fetchUsers = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const endpoints = [
          "/api/admin/users/",
          "/api/users/",
          "/api/auth/users/",
        ];

        let loadedUsers = null;
        let lastError = null;

        for (const endpoint of endpoints) {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            let response;

            try {
              response = await fetch(
                `${API_BASE}${endpoint}`,
                {
                  method: "GET",
                  headers: getHeaders(),
                  signal: controller.signal,
                }
              );
            } finally {
              clearTimeout(timeoutId);
            }

            if (!response.ok) {
              lastError = new Error(
                `${endpoint} returned ${response.status}`
              );
              continue;
            }

            const data = await response.json();

            loadedUsers = normalizeList(data);
            break;
          } catch (err) {
            lastError = err;
          }
        }

        if (loadedUsers === null) {
          throw (
            lastError ||
            new Error(
              "Unable to load users"
            )
          );
        }

        setUsers(loadedUsers);
        setCurrentPage(1);
      } catch (err) {
        console.error(
          "Users loading error:",
          err
        );

        setError(
          "Unable to load users. Please make sure the Django server is running."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getHeaders]
  );

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    const closeMenu = () => {
      setOpenMenu(null);
    };

    document.addEventListener(
      "click",
      closeMenu
    );

    return () => {
      document.removeEventListener(
        "click",
        closeMenu
      );
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const searchValue =
      search.trim().toLowerCase();

    return users.filter((user) => {
      const name =
        getUserName(user).toLowerCase();

      const email =
        getEmail(user).toLowerCase();

      const username = String(
        user?.username || ""
      ).toLowerCase();

      const role = getRole(user);
      const status = getStatus(user);

      const matchesSearch =
        !searchValue ||
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        username.includes(searchValue);

      const matchesRole =
        roleFilter === "all" ||
        role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredUsers.length /
        ITEMS_PER_PAGE
    )
  );

  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const paginatedUsers = useMemo(() => {
    const start =
      (safeCurrentPage - 1) *
      ITEMS_PER_PAGE;

    return filteredUsers.slice(
      start,
      start + ITEMS_PER_PAGE
    );
  }, [
    filteredUsers,
    safeCurrentPage,
  ]);

  const stats = useMemo(() => {
    const total = users.length;

    const active = users.filter(
      (user) => getStatus(user) === "active"
    ).length;

    const inactive = users.filter(
      (user) =>
        getStatus(user) === "inactive"
    ).length;

    const recruiters = users.filter(
      (user) =>
        getRole(user) === "recruiter"
    ).length;

    const jobSeekers = users.filter(
      (user) =>
        getRole(user) === "job_seeker"
    ).length;

    const admins = users.filter(
      (user) =>
        getRole(user) === "admin"
    ).length;

    return {
      total,
      active,
      inactive,
      recruiters,
      jobSeekers,
      admins,
    };
  }, [users]);

  const changePage = (page) => {
    if (
      page < 1 ||
      page > totalPages
    ) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateUserStatus = async (
    user,
    newStatus
  ) => {
    const userId = getUserId(user);

    if (!userId) {
      setError(
        "User ID is missing. Unable to update this user."
      );
      return;
    }

    try {
      setActionLoading(userId);
      setOpenMenu(null);
      setError("");

      const endpoints = [
        `/api/admin/users/${userId}/`,
        `/api/users/${userId}/`,
      ];

      let updated = false;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "PATCH",
              headers: getHeaders(),
              body: JSON.stringify({
                status: newStatus,
                is_active:
                  newStatus === "active",
              }),
            }
          );

          if (
            response.ok ||
            response.status === 204
          ) {
            updated = true;
            break;
          }

          lastError = new Error(
            `${endpoint} returned ${response.status}`
          );
        } catch (err) {
          lastError = err;
        }
      }

      if (!updated) {
        throw (
          lastError ||
          new Error(
            "Unable to update user"
          )
        );
      }

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          getUserId(item) === userId
            ? {
                ...item,
                status: newStatus,
                is_active:
                  newStatus === "active",
              }
            : item
        )
      );
    } catch (err) {
      console.error(
        "User status update error:",
        err
      );

      setError(
        "Unable to update user status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const deleteUser = async (user) => {
    const userId = getUserId(user);

    if (!userId) {
      setError(
        "User ID is missing. Unable to delete this user."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${getUserName(
        user
      )}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(userId);
      setOpenMenu(null);
      setError("");

      const endpoints = [
        `/api/admin/users/${userId}/`,
        `/api/users/${userId}/`,
      ];

      let deleted = false;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(
            `${API_BASE}${endpoint}`,
            {
              method: "DELETE",
              headers: getHeaders(),
            }
          );

          if (
            response.ok ||
            response.status === 204
          ) {
            deleted = true;
            break;
          }

          lastError = new Error(
            `${endpoint} returned ${response.status}`
          );
        } catch (err) {
          lastError = err;
        }
      }

      if (!deleted) {
        throw (
          lastError ||
          new Error(
            "Unable to delete user"
          )
        );
      }

      setUsers((previousUsers) =>
        previousUsers.filter(
          (item) =>
            getUserId(item) !== userId
        )
      );

      if (
        selectedUser &&
        getUserId(selectedUser) === userId
      ) {
        setSelectedUser(null);
      }
    } catch (err) {
      console.error(
        "User delete error:",
        err
      );

      setError(
        "Unable to delete user."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];

    if (totalPages <= 5) {
      for (
        let page = 1;
        page <= totalPages;
        page += 1
      ) {
        pages.push(page);
      }

      return pages;
    }

    if (safeCurrentPage <= 3) {
      return [1, 2, 3, 4, 5];
    }

    if (
      safeCurrentPage >=
      totalPages - 2
    ) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      safeCurrentPage - 2,
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
      safeCurrentPage + 2,
    ];
  };

  return (
    <div className="admin-users-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-users-page {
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

        .users-container {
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

        .refresh-button {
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

        .refresh-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .refresh-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .stat-card {
          min-width: 0;
          padding: 17px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .stat-icon {
          width: 39px;
          height: 39px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #111827;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-label {
          margin-top: 13px;
          color: #6b7280;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-value {
          margin-top: 5px;
          color: #111827;
          font-size: 25px;
          line-height: 1;
          font-weight: 750;
        }

        .stat-note {
          margin-top: 7px;
          color: #9ca3af;
          font-size: 10px;
        }

        .filters-card {
          margin-bottom: 16px;
          padding: 14px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
        }

        .filters {
          display: grid;
          grid-template-columns: minmax(220px, 1fr) 170px 170px;
          gap: 10px;
        }

        .search-box {
          position: relative;
        }

        .search-icon {
          position: absolute;
          top: 50%;
          left: 12px;
          transform: translateY(-50%);
          color: #9ca3af;
          pointer-events: none;
        }

        .search-input,
        .filter-select {
          width: 100%;
          height: 40px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          outline: none;
          background: #ffffff;
          color: #374151;
          font-size: 13px;
          transition: 0.2s ease;
        }

        .search-input {
          padding: 0 13px 0 37px;
        }

        .filter-select {
          padding: 0 11px;
          cursor: pointer;
        }

        .search-input:focus,
        .filter-select:focus {
          border-color: #6b7280;
          box-shadow: 0 0 0 2px rgba(17, 24, 39, 0.04);
        }

        .error-box {
          margin-bottom: 16px;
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

        .table-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .table-header {
          min-height: 62px;
          padding: 15px 17px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .table-title h2 {
          margin: 0;
          color: #111827;
          font-size: 14px;
          font-weight: 700;
        }

        .table-title p {
          margin: 4px 0 0;
          color: #9ca3af;
          font-size: 11px;
        }

        .result-count {
          color: #6b7280;
          font-size: 11px;
          white-space: nowrap;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 900px;
          border-collapse: collapse;
        }

        th {
          padding: 12px 17px;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
          color: #6b7280;
          text-align: left;
          text-transform: uppercase;
          letter-spacing: 0.35px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        td {
          padding: 13px 17px;
          border-bottom: 1px solid #f0f1f3;
          color: #374151;
          font-size: 12px;
          vertical-align: middle;
        }

        tbody tr:hover {
          background: #fafafa;
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        .user-cell {
          min-width: 220px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 37px;
          height: 37px;
          flex: 0 0 37px;
          border-radius: 8px;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 750;
          text-transform: uppercase;
        }

        .user-info {
          min-width: 0;
        }

        .user-name {
          max-width: 220px;
          overflow: hidden;
          color: #111827;
          font-size: 12px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .username {
          max-width: 220px;
          margin-top: 3px;
          overflow: hidden;
          color: #9ca3af;
          font-size: 10px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .email-cell {
          min-width: 190px;
          display: flex;
          align-items: center;
          gap: 7px;
          color: #6b7280;
        }

        .email-cell svg {
          flex: 0 0 auto;
          color: #9ca3af;
        }

        .phone-cell {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #6b7280;
          white-space: nowrap;
        }

        .phone-cell svg {
          color: #9ca3af;
        }

        .role-badge,
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .role-badge {
          background: #f3f4f6;
          color: #374151;
        }

        .status-badge.active {
          background: #f0fdf4;
          color: #166534;
        }

        .status-badge.inactive {
          background: #fef2f2;
          color: #991b1b;
        }

        .date-cell {
          color: #6b7280;
          white-space: nowrap;
        }

        .actions-cell {
          width: 60px;
          text-align: right;
        }

        .menu-wrapper {
          position: relative;
          display: inline-block;
        }

        .menu-button {
          width: 32px;
          height: 32px;
          border: 1px solid transparent;
          border-radius: 7px;
          background: transparent;
          color: #6b7280;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .menu-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 5px);
          right: 0;
          z-index: 20;
          width: 165px;
          padding: 5px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          box-shadow:
            0 8px 25px rgba(17, 24, 39, 0.09);
        }

        .menu-item {
          width: 100%;
          min-height: 34px;
          padding: 0 9px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #374151;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          text-align: left;
          font-size: 11px;
          font-weight: 600;
        }

        .menu-item:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .menu-item.danger {
          color: #991b1b;
        }

        .menu-item.danger:hover {
          background: #fef2f2;
        }

        .menu-divider {
          height: 1px;
          margin: 4px 0;
          background: #f0f1f3;
        }

        .empty-state {
          padding: 55px 20px;
          text-align: center;
          color: #9ca3af;
          font-size: 12px;
        }

        .empty-icon {
          width: 42px;
          height: 42px;
          margin: 0 auto 10px;
          border-radius: 9px;
          background: #f3f4f6;
          color: #9ca3af;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pagination {
          min-height: 62px;
          padding: 12px 17px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-top: 1px solid #e5e7eb;
        }

        .pagination-info {
          color: #9ca3af;
          font-size: 11px;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .page-button {
          min-width: 31px;
          height: 31px;
          padding: 0 8px;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          background: #ffffff;
          color: #6b7280;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 11px;
          font-weight: 650;
        }

        .page-button:hover:not(:disabled) {
          background: #f9fafb;
          border-color: #d1d5db;
          color: #111827;
        }

        .page-button.active {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .page-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          padding: 20px;
          background: rgba(17, 24, 39, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal {
          width: min(520px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border-radius: 12px;
          box-shadow:
            0 20px 50px rgba(17, 24, 39, 0.18);
        }

        .modal-header {
          padding: 17px 18px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .modal-title-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #f3f4f6;
          color: #111827;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-title h2 {
          margin: 0;
          color: #111827;
          font-size: 15px;
          font-weight: 750;
        }

        .modal-title p {
          margin: 3px 0 0;
          color: #9ca3af;
          font-size: 10px;
        }

        .close-button {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 7px;
          background: transparent;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .close-button:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .modal-body {
          padding: 20px;
        }

        .profile-header {
          padding-bottom: 18px;
          display: flex;
          align-items: center;
          gap: 13px;
          border-bottom: 1px solid #f0f1f3;
        }

        .large-avatar {
          width: 55px;
          height: 55px;
          border-radius: 10px;
          background: #111827;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 750;
        }

        .profile-name {
          color: #111827;
          font-size: 16px;
          font-weight: 750;
        }

        .profile-email {
          margin-top: 4px;
          color: #6b7280;
          font-size: 11px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          padding-top: 18px;
        }

        .detail-item {
          padding: 12px;
          background: #f9fafb;
          border: 1px solid #f0f1f3;
          border-radius: 8px;
        }

        .detail-label {
          color: #9ca3af;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .detail-value {
          margin-top: 5px;
          color: #374151;
          font-size: 12px;
          font-weight: 650;
          word-break: break-word;
        }

        .modal-footer {
          padding: 13px 18px;
          border-top: 1px solid #e5e7eb;
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .modal-button {
          height: 36px;
          padding: 0 13px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: #ffffff;
          color: #374151;
          cursor: pointer;
          font-size: 11px;
          font-weight: 650;
        }

        .modal-button:hover {
          background: #f9fafb;
        }

        .modal-button.dark {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .spinner {
          animation: userSpin 0.9s linear infinite;
        }

        @keyframes userSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 850px) {
          .admin-users-page {
            padding: 24px;
          }

          .page-header {
            flex-direction: column;
          }

          .filters {
            grid-template-columns: 1fr 1fr;
          }

          .search-box {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 600px) {
          .admin-users-page {
            padding: 18px;
          }

          .page-heading h1 {
            font-size: 23px;
          }

          .header-actions {
            width: 100%;
          }

          .refresh-button {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .filters {
            grid-template-columns: 1fr;
          }

          .search-box {
            grid-column: auto;
          }

          .table-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .pagination {
            align-items: flex-start;
            flex-direction: column;
          }

          .pagination-controls {
            width: 100%;
            justify-content: flex-end;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="users-container">
        <div className="page-header">
          <div className="page-heading">
            <h1>Users</h1>
            <p>
              Manage registered users,
              recruiters, job seekers, and
              administrator accounts.
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="refresh-button"
              onClick={() =>
                fetchUsers(true)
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
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <UsersIcon />
              </div>
            </div>

            <div className="stat-label">
              Total Users
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : stats.total}
            </div>

            <div className="stat-note">
              All registered accounts
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <UserCheck size={19} />
              </div>
            </div>

            <div className="stat-label">
              Active Users
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : stats.active}
            </div>

            <div className="stat-note">
              Currently active accounts
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <BriefcaseIcon />
              </div>
            </div>

            <div className="stat-label">
              Recruiters
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : stats.recruiters}
            </div>

            <div className="stat-note">
              Recruiter accounts
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon">
                <UserRound size={19} />
              </div>
            </div>

            <div className="stat-label">
              Job Seekers
            </div>

            <div className="stat-value">
              {loading
                ? "—"
                : stats.jobSeekers}
            </div>

            <div className="stat-note">
              Candidate accounts
            </div>
          </div>
        </div>

        {error && (
          <div className="error-box">
            <XCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="filters-card">
          <div className="filters">
            <div className="search-box">
              <Search
                className="search-icon"
                size={16}
              />

              <input
                type="text"
                className="search-input"
                placeholder="Search by name, email or username..."
                value={search}
                onChange={(event) => {
                  setSearch(
                    event.target.value
                  );
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              className="filter-select"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(
                  event.target.value
                );
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Roles
              </option>

              <option value="job_seeker">
                Job Seeker
              </option>

              <option value="recruiter">
                Recruiter
              </option>

              <option value="admin">
                Admin
              </option>
            </select>

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target.value
                );
                setCurrentPage(1);
              }}
            >
              <option value="all">
                All Status
              </option>

              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>
        </div>

        <div className="table-card">
          <div className="table-header">
            <div className="table-title">
              <h2>
                Registered Users
              </h2>

              <p>
                User accounts available in
                the portal
              </p>
            </div>

            <div className="result-count">
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1
                ? "user"
                : "users"}{" "}
              found
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              Loading users...
            </div>
          ) : paginatedUsers.length ===
            0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <UserX size={19} />
              </div>

              <div>
                No users found.
              </div>
            </div>
          ) : (
            <>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedUsers.map(
                      (user, index) => {
                        const userId =
                          getUserId(user) ||
                          `user-${index}`;

                        const name =
                          getUserName(user);

                        const role =
                          getRole(user);

                        const status =
                          getStatus(user);

                        const initials =
                          name
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map(
                              (part) =>
                                part[0]
                            )
                            .join("") ||
                          "U";

                        return (
                          <tr
                            key={userId}
                          >
                            <td>
                              <div className="user-cell">
                                <div className="avatar">
                                  {initials}
                                </div>

                                <div className="user-info">
                                  <div className="user-name">
                                    {name}
                                  </div>

                                  <div className="username">
                                    {user?.username
                                      ? `@${user.username}`
                                      : "Registered user"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="email-cell">
                                <Mail
                                  size={13}
                                />

                                <span>
                                  {getEmail(
                                    user
                                  )}
                                </span>
                              </div>
                            </td>

                            <td>
                              <div className="phone-cell">
                                <Phone
                                  size={13}
                                />

                                <span>
                                  {getPhone(
                                    user
                                  )}
                                </span>
                              </div>
                            </td>

                            <td>
                              <span className="role-badge">
                                {role ===
                                  "admin" && (
                                  <ShieldCheck
                                    size={
                                      11
                                    }
                                  />
                                )}

                                {formatRole(
                                  role
                                )}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${status}`}
                              >
                                {status ===
                                "active" ? (
                                  <CheckCircle2
                                    size={
                                      11
                                    }
                                  />
                                ) : (
                                  <Ban
                                    size={
                                      11
                                    }
                                  />
                                )}

                                {status ===
                                "active"
                                  ? "Active"
                                  : "Inactive"}
                              </span>
                            </td>

                            <td>
                              <div className="date-cell">
                                {formatDate(
                                  getJoinedDate(
                                    user
                                  )
                                )}
                              </div>
                            </td>

                            <td className="actions-cell">
                              <div
                                className="menu-wrapper"
                                onClick={(
                                  event
                                ) =>
                                  event.stopPropagation()
                                }
                              >
                                <button
                                  type="button"
                                  className="menu-button"
                                  onClick={() =>
                                    setOpenMenu(
                                      openMenu ===
                                        userId
                                        ? null
                                        : userId
                                    )
                                  }
                                  disabled={
                                    actionLoading ===
                                    userId
                                  }
                                  aria-label="User actions"
                                >
                                  {actionLoading ===
                                  userId ? (
                                    <RefreshCw
                                      size={
                                        15
                                      }
                                      className="spinner"
                                    />
                                  ) : (
                                    <MoreVertical
                                      size={
                                        16
                                      }
                                    />
                                  )}
                                </button>

                                {openMenu ===
                                  userId && (
                                  <div className="dropdown-menu">
                                    <button
                                      type="button"
                                      className="menu-item"
                                      onClick={() => {
                                        setSelectedUser(
                                          user
                                        );
                                        setOpenMenu(
                                          null
                                        );
                                      }}
                                    >
                                      <Eye
                                        size={
                                          14
                                        }
                                      />
                                      View Details
                                    </button>

                                    <div className="menu-divider" />

                                    {status ===
                                    "active" ? (
                                      <button
                                        type="button"
                                        className="menu-item"
                                        onClick={() =>
                                          updateUserStatus(
                                            user,
                                            "inactive"
                                          )
                                        }
                                      >
                                        <UserX
                                          size={
                                            14
                                          }
                                        />
                                        Deactivate
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="menu-item"
                                        onClick={() =>
                                          updateUserStatus(
                                            user,
                                            "active"
                                          )
                                        }
                                      >
                                        <UserCheck
                                          size={
                                            14
                                          }
                                        />
                                        Activate
                                      </button>
                                    )}

                                    <div className="menu-divider" />

                                    <button
                                      type="button"
                                      className="menu-item danger"
                                      onClick={() =>
                                        deleteUser(
                                          user
                                        )
                                      }
                                    >
                                      <Trash2
                                        size={
                                          14
                                        }
                                      />
                                      Delete User
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <div className="pagination-info">
                  Showing{" "}
                  {filteredUsers.length ===
                  0
                    ? 0
                    : (safeCurrentPage -
                        1) *
                        ITEMS_PER_PAGE +
                      1}{" "}
                  -{" "}
                  {Math.min(
                    safeCurrentPage *
                      ITEMS_PER_PAGE,
                    filteredUsers.length
                  )}{" "}
                  of{" "}
                  {filteredUsers.length}
                </div>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-button"
                    onClick={() =>
                      changePage(
                        safeCurrentPage -
                          1
                      )
                    }
                    disabled={
                      safeCurrentPage === 1
                    }
                  >
                    <ChevronLeft
                      size={15}
                    />
                  </button>

                  {renderPageNumbers().map(
                    (page) => (
                      <button
                        type="button"
                        key={page}
                        className={`page-button ${
                          safeCurrentPage ===
                          page
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          changePage(page)
                        }
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    className="page-button"
                    onClick={() =>
                      changePage(
                        safeCurrentPage +
                          1
                      )
                    }
                    disabled={
                      safeCurrentPage ===
                      totalPages
                    }
                  >
                    <ChevronRight
                      size={15}
                    />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {selectedUser && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedUser(null)
          }
        >
          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="modal-header">
              <div className="modal-title">
                <div className="modal-title-icon">
                  <UserRound size={17} />
                </div>

                <div>
                  <h2>
                    User Details
                  </h2>

                  <p>
                    Account information
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() =>
                  setSelectedUser(null)
                }
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </div>

            <div className="modal-body">
              <div className="profile-header">
                <div className="large-avatar">
                  {getUserName(
                    selectedUser
                  )
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map(
                      (part) =>
                        part[0]
                    )
                    .join("")
                    .toUpperCase()}
                </div>

                <div>
                  <div className="profile-name">
                    {getUserName(
                      selectedUser
                    )}
                  </div>

                  <div className="profile-email">
                    {getEmail(
                      selectedUser
                    )}
                  </div>
                </div>
              </div>

              <div className="details-grid">
                <div className="detail-item">
                  <div className="detail-label">
                    User ID
                  </div>

                  <div className="detail-value">
                    {String(
                      getUserId(
                        selectedUser
                      ) || "—"
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Username
                  </div>

                  <div className="detail-value">
                    {selectedUser
                      ?.username
                      ? `@${selectedUser.username}`
                      : "—"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Email
                  </div>

                  <div className="detail-value">
                    {getEmail(
                      selectedUser
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Phone
                  </div>

                  <div className="detail-value">
                    {getPhone(
                      selectedUser
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Role
                  </div>

                  <div className="detail-value">
                    {formatRole(
                      getRole(
                        selectedUser
                      )
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Status
                  </div>

                  <div className="detail-value">
                    {getStatus(
                      selectedUser
                    ) === "active"
                      ? "Active"
                      : "Inactive"}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Joined
                  </div>

                  <div className="detail-value">
                    {formatDate(
                      getJoinedDate(
                        selectedUser
                      )
                    )}
                  </div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">
                    Staff Account
                  </div>

                  <div className="detail-value">
                    {selectedUser
                      ?.is_staff
                      ? "Yes"
                      : "No"}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="modal-button"
                onClick={() =>
                  setSelectedUser(null)
                }
              >
                Close
              </button>

              {getStatus(
                selectedUser
              ) === "active" ? (
                <button
                  type="button"
                  className="modal-button dark"
                  onClick={() => {
                    updateUserStatus(
                      selectedUser,
                      "inactive"
                    );
                    setSelectedUser(null);
                  }}
                >
                  Deactivate
                </button>
              ) : (
                <button
                  type="button"
                  className="modal-button dark"
                  onClick={() => {
                    updateUserStatus(
                      selectedUser,
                      "active"
                    );
                    setSelectedUser(null);
                  }}
                >
                  Activate
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const UsersIcon = () => (
  <UsersLucide size={19} />
);

const BriefcaseIcon = () => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect
      width="20"
      height="14"
      x="2"
      y="7"
      rx="2"
    />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    <path d="M2 12h20" />
  </svg>
);

export default Users;