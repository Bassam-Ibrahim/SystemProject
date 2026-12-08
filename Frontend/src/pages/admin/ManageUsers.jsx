
import { useEffect, useMemo, useState } from "react";

const API_URL = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/admin`;
function Icon({ name, size = 20, className = "" }) {
  const icons = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    ban: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m4.93 4.93 14.14 14.14" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

const statusStyles = {
  pending: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-700",
  blocked: "bg-slate-100 text-slate-700",
};

const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  blocked: "Blocked",
};

// Backend stores blocking separately from registration status.
function getUserStatus(user) {
  if (user.isBlocked === true) return "blocked";
  return user.status;
}

function getUserId(user) {
  return user._id || user.id;
}

function getUserDate(user) {
  return user.createdAt || user.joinedAt;
}

function StatCard({ title, value, icon, color, iconBg }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 ${color} bg-white p-5 shadow-sm`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-800">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon name={icon} size={22} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {statusLabels[status] || status || "Unknown"}
    </span>
  );
}

function ConfirmModal({ action, user, onConfirm, onCancel, loading }) {
  if (!action || !user) return null;

  const details = {
    approve: {
      title: "Approve Account",
      message: `Are you sure you want to approve ${user.fullName}'s account?`,
      button: "Approve Account",
      color: "bg-emerald-600 hover:bg-emerald-700",
    },
    reject: {
      title: "Reject Registration",
      message: `Are you sure you want to reject ${user.fullName}'s registration?`,
      button: "Reject Registration",
      color: "bg-red-600 hover:bg-red-700",
    },
    block: {
      title: "Block User",
      message: `Are you sure you want to block ${user.fullName}? This user will no longer be able to access their account.`,
      button: "Block User",
      color: "bg-red-600 hover:bg-red-700",
    },
    unblock: {
      title: "Unblock User",
      message: `Are you sure you want to unblock ${user.fullName}?`,
      button: "Unblock User",
      color: "bg-emerald-600 hover:bg-emerald-700",
    },
  };

  const current = details[action];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f1f3] text-[#0f4c5c]">
            <Icon name="users" size={22} />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <Icon name="close" />
          </button>
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-800">
          {current.title}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {current.message}
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${current.color}`}
          >
            {loading ? "Please wait..." : current.button}
          </button>
        </div>
      </div>
    </div>
  );
}

function UserDetailsModal({ user, onClose }) {
  if (!user) return null;

  const status = getUserStatus(user);
  const date = getUserDate(user);

  const details = [
    ["Full Name", user.fullName],
    ["Email Address", user.email],
    ["Account Type", user.accountType],
    ["Phone Number", user.phone],
    ["College", user.college],
    ["Department", user.department],
    ["Profession", user.profession],
    [
      "Registration Date",
      date ? new Date(date).toLocaleDateString("en-GB") : null,
    ],
    ["Account Status", statusLabels[status] || status],
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0f4c5c]">
              User Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Account information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close details"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#f4f8f8] p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0f4c5c] text-lg font-bold text-white">
            {user.fullName
              ?.split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")}
          </div>

          <div>
            <p className="font-semibold text-slate-800">{user.fullName}</p>
            <p className="text-sm capitalize text-slate-500">
              {user.accountType}
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {details
            .filter(([, value]) => value !== null && value !== undefined && value !== "")
            .map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between"
              >
                <span className="text-sm text-slate-500">{label}</span>
                <span className="break-all text-sm font-medium capitalize text-slate-800 sm:text-right">
                  {value}
                </span>
              </div>
            ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3f4d]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState(null);
  const [modalAction, setModalAction] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Load real users from the backend.
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in. Please login again.");
      }

      const response = await fetch(`${API_URL}/users`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users.");
      }

      // Supports the controller response: { users: [...] }
      const receivedUsers = data.users || data.data?.users;

      if (!Array.isArray(receivedUsers)) {
        throw new Error("Invalid users response from server.");
      }

      setUsers(receivedUsers);
    } catch (err) {
      setError(err.message || "Something went wrong while loading users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const stats = useMemo(
    () => ({
      total: users.length,
      pending: users.filter((user) => user.status === "pending").length,
      approved: users.filter(
        (user) => user.status === "approved" && user.isBlocked !== true
      ).length,
      blocked: users.filter((user) => user.isBlocked === true).length,
    }),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        (user.fullName || "").toLowerCase().includes(term) ||
        (user.email || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" || getUserStatus(user) === statusFilter;

      const matchesType =
        typeFilter === "all" || user.accountType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [users, search, statusFilter, typeFilter]);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };

  const openAction = (user, action) => {
    setSelectedUser(user);
    setModalAction(action);
  };

  // Execute the selected action on the backend.
  const handleConfirmAction = async () => {
    if (!selectedUser || !modalAction || actionLoading) return;

    try {
      setActionLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in. Please login again.");
      }

      const userId = getUserId(selectedUser);

      const response = await fetch(
        `${API_URL}/users/${userId}/${modalAction}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${modalAction} user.`);
      }

      const messages = {
        approve: "Account approved successfully.",
        reject: "Registration rejected successfully.",
        block: "User blocked successfully.",
        unblock: "User unblocked successfully.",
      };

      setModalAction(null);
      setSelectedUser(null);

      showToast(messages[modalAction]);

      // Refresh the list using the database as the source of truth.
      await fetchUsers();
    } catch (err) {
      showToast(err.message || "The operation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f4c5c]">
            Manage Users
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review registrations and manage student and staff accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="w-fit rounded-lg border border-[#0f4c5c] px-4 py-2 text-sm font-semibold text-[#0f4c5c] hover:bg-[#e6f1f3] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh Users"}
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.total}
          icon="users"
          color="border-l-sky-500"
          iconBg="bg-sky-50 text-sky-700"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon="clock"
          color="border-l-amber-400"
          iconBg="bg-amber-50 text-amber-800"
        />

        <StatCard
          title="Approved"
          value={stats.approved}
          icon="check"
          color="border-l-emerald-500"
          iconBg="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Blocked"
          value={stats.blocked}
          icon="ban"
          color="border-l-red-400"
          iconBg="bg-red-50 text-red-700"
        />
      </section>

      {/* Users Management */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Users
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage registered accounts.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Icon
                  name="search"
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/10 sm:w-64"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c] sm:w-40"
              >
                <option value="all">All Types</option>
                <option value="student">Students</option>
                <option value="staff">Staff</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c] sm:w-40"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between px-5 py-3">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredUsers.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {users.length}
            </span>{" "}
            users
          </p>

          {(search || statusFilter !== "all" || typeFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setTypeFilter("all");
              }}
              className="text-xs font-semibold text-[#0f4c5c] hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="px-5 py-14 text-center text-sm text-slate-500">
            Loading users from database...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchUsers}
              className="mt-4 rounded-lg bg-[#0f4c5c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0c3f4d]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Users Table */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-y border-slate-200">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    User
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Account Type
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Joined Date
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const status = getUserStatus(user);
                  const userId = getUserId(user);
                  const joinedAt = getUserDate(user);

                  return (
                    <tr
                      key={userId}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f1f3] text-sm font-bold text-[#0f4c5c]">
                            {user.fullName
                              ?.split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")}
                          </div>

                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                              {user.fullName}
                            </p>
                            <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm capitalize text-slate-600">
                          {user.accountType}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="whitespace-nowrap text-sm text-slate-500">
                          {joinedAt
                            ? new Date(joinedAt).toLocaleDateString("en-GB")
                            : "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="View Details"
                            onClick={() => setSelectedUser(user)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-[#0f4c5c] hover:bg-[#e6f1f3] hover:text-[#0f4c5c]"
                          >
                            <Icon name="eye" size={17} />
                          </button>

                          {status === "pending" && (
                            <>
                              <button
                                type="button"
                                title="Approve"
                                onClick={() => openAction(user, "approve")}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-700 transition-colors hover:bg-emerald-50"
                              >
                                <Icon name="check" size={17} />
                              </button>

                              <button
                                type="button"
                                title="Reject"
                                onClick={() => openAction(user, "reject")}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50"
                              >
                                <Icon name="close" size={17} />
                              </button>
                            </>
                          )}

                          {status === "approved" && (
                            <button
                              type="button"
                              title="Block User"
                              onClick={() => openAction(user, "block")}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50"
                            >
                              <Icon name="ban" size={17} />
                            </button>
                          )}

                          {status === "blocked" && (
                            <button
                              type="button"
                              title="Unblock User"
                              onClick={() => openAction(user, "unblock")}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-700 transition-colors hover:bg-emerald-50"
                            >
                              <Icon name="check" size={17} />
                            </button>
                          )}

                          {status === "rejected" && (
                            <span className="px-2 text-xs text-slate-400">
                              No actions
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-5 py-14 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Icon name="search" size={22} />
                      </div>

                      <p className="mt-3 font-semibold text-slate-700">
                        No users found
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        No matching accounts were returned from the database.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-400">
            User information and account actions are connected to the backend.
          </p>
        </div>
      </section>

      {/* Confirmation Modal */}
      <ConfirmModal
        action={modalAction}
        user={selectedUser}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setModalAction(null);
          setSelectedUser(null);
        }}
      />

      {/* User Details Modal */}
      {!modalAction && selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[110] flex max-w-[90vw] items-center gap-3 rounded-xl bg-[#0f4c5c] px-5 py-4 text-sm font-medium text-white shadow-lg">
          <Icon name="check" size={19} />
          {toast}
        </div>
      )}
    </div>
  );
}
