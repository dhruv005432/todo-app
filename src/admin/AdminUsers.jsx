import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faDownload,
  faFileCsv,
  faFileExcel,
  faMagnifyingGlass,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";
import {
  exportSingleUserExcel,
  exportUsersCsv,
  exportUsersExcel,
} from "../utils/exportExcel";

function AdminUsers() {
  const { users, tasks } = useTasks();
  const [query, setQuery] = useState("");
  const [exporting, setExporting] = useState(""); // "" | "xlsx" | "csv" | userId
  const [lastExport, setLastExport] = useState("");

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.fullName || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
    );
  }, [users, query]);

  const handleExportAllExcel = async () => {
    if (filteredUsers.length === 0) return;
    setExporting("xlsx");
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    const filename = exportUsersExcel(filteredUsers, tasks);
    setLastExport(`Saved Excel file: ${filename} (2 sheets: Registered Users & User Tasks)`);
    setExporting("");
  };

  const handleExportCsv = async () => {
    if (filteredUsers.length === 0) return;
    setExporting("csv");
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const filename = exportUsersCsv(filteredUsers, tasks);
    setLastExport(`Saved CSV file: ${filename}`);
    setExporting("");
  };

  const handleExportSingle = async (user) => {
    setExporting(user.id);
    await new Promise((resolve) => window.setTimeout(resolve, 280));
    const filename = exportSingleUserExcel(user, tasks);
    setLastExport(`Saved Excel sheet for ${user.fullName}: ${filename}`);
    setExporting("");
  };

  return (
    <div className="space-y-5">
      {/* Header + Excel Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Registered Users
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Save user records &amp; task approval reports directly to an Excel sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={filteredUsers.length === 0 || Boolean(exporting)}
            onClick={handleExportAllExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm flex items-center gap-2 transition cursor-pointer"
          >
            {exporting === "xlsx" ? (
              <ButtonSpinner />
            ) : (
              <FontAwesomeIcon icon={faFileExcel} />
            )}
            {exporting === "xlsx" ? "Creating Excel..." : "Export Excel (.xlsx)"}
          </button>

          <button
            type="button"
            disabled={filteredUsers.length === 0 || Boolean(exporting)}
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            {exporting === "csv" ? (
              <ButtonSpinner />
            ) : (
              <FontAwesomeIcon icon={faFileCsv} className="text-blue-500" />
            )}
            {exporting === "csv" ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Confirmation Banner after Export */}
      {lastExport && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-600 dark:text-emerald-400" />
            {lastExport}
          </span>
          <button
            type="button"
            onClick={() => setLastExport("")}
            className="text-emerald-700 dark:text-emerald-300 font-semibold hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Info Bar */}
      {users.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search user by name or email..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing{" "}
            <strong className="text-slate-800 dark:text-slate-100">
              {filteredUsers.length}
            </strong>{" "}
            user{filteredUsers.length === 1 ? "" : "s"} ·{" "}
            <strong className="text-slate-800 dark:text-slate-100">{tasks.length}</strong> total
            task{tasks.length === 1 ? "" : "s"} included in Excel
          </div>
        </div>
      )}

      {/* Table */}
      {users.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
          <FontAwesomeIcon icon={faUsers} className="text-2xl text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No registered users yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            When users register or log in from the User Portal, they will appear here.
          </p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No users match “{query}”
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5 text-center">Total Tasks</th>
                  <th className="px-4 py-3.5 text-center">Pending</th>
                  <th className="px-4 py-3.5 text-center">Approved</th>
                  <th className="px-4 py-3.5 text-center">Rejected</th>
                  <th className="px-4 py-3.5 text-center">Excel Sheet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((user) => {
                  const userTasks = tasks.filter(
                    (t) =>
                      (t.ownerEmail || "").toLowerCase() ===
                      (user.email || "").toLowerCase()
                  );
                  const pending = userTasks.filter(
                    (t) => (t.approvalStatus || "Pending") === "Pending"
                  ).length;
                  const approved = userTasks.filter(
                    (t) => t.approvalStatus === "Approved"
                  ).length;
                  const rejected = userTasks.filter(
                    (t) => t.approvalStatus === "Rejected"
                  ).length;

                  const initials = (user.fullName || user.email || "U")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((s) => s[0].toUpperCase())
                    .join("");

                  const isRowLoading = exporting === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">
                              {user.fullName}
                            </div>
                            <div className="text-xs text-slate-500 truncate">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{user.joinedAt}</td>
                      <td className="px-4 py-3.5 text-center font-bold text-slate-800 dark:text-slate-100">
                        {userTasks.length}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                          {pending}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {approved}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                          {rejected}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          disabled={Boolean(exporting)}
                          onClick={() => handleExportSingle(user)}
                          title={`Download Excel sheet for ${user.fullName}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 dark:text-emerald-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          {isRowLoading ? (
                            <ButtonSpinner />
                          ) : (
                            <FontAwesomeIcon icon={faDownload} className="text-[11px]" />
                          )}
                          .xlsx
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
