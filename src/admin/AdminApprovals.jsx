import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faDownload,
  faFileCsv,
  faFileExcel,
  faMagnifyingGlass,
  faRotateLeft,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";
import {
  exportSingleTaskExcel,
  exportTasksCsv,
  exportTasksExcel,
} from "../utils/exportExcel";

const BADGE_META = {
  Pending: {
    label: "Pending Approval",
    icon: faClock,
    style:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
  },
  Approved: {
    label: "Approved",
    icon: faCircleCheck,
    style:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
  },
  Rejected: {
    label: "Rejected",
    icon: faCircleXmark,
    style:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900",
  },
};

function AdminApprovals({ defaultFilter = "Pending", title = "Task Approvals" }) {
  const { tasks, openAdminActionModal, resetTaskApproval } = useTasks();
  const [filter, setFilter] = useState(defaultFilter);
  const [query, setQuery] = useState("");
  const [exporting, setExporting] = useState(""); // "" | "xlsx" | "csv" | taskId
  const [lastExport, setLastExport] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((task) => {
        const approval = task.approvalStatus || "Pending";
        if (filter !== "All" && approval !== filter) return false;
        if (q) {
          const hit =
            task.title.toLowerCase().includes(q) ||
            (task.description || "").toLowerCase().includes(q) ||
            (task.ownerName || "").toLowerCase().includes(q) ||
            (task.ownerEmail || "").toLowerCase().includes(q) ||
            (task.category || "").toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) =>
        (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || "")
      );
  }, [tasks, filter, query]);

  const exportLabel = filter === "All" ? "All Tasks" : `${filter} Tasks`;

  const handleExportExcel = async () => {
    if (filtered.length === 0) return;
    setExporting("xlsx");
    await new Promise((resolve) => window.setTimeout(resolve, 320));
    const filename = exportTasksExcel(filtered, exportLabel);
    setLastExport(
      `Saved Excel sheet: ${filename} (${filtered.length} task${filtered.length === 1 ? "" : "s"} + Summary sheet)`
    );
    setExporting("");
  };

  const handleExportCsv = async () => {
    if (filtered.length === 0) return;
    setExporting("csv");
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const filename = exportTasksCsv(filtered, exportLabel);
    setLastExport(`Saved CSV file: ${filename}`);
    setExporting("");
  };

  const handleExportSingle = async (task) => {
    setExporting(task.id);
    await new Promise((resolve) => window.setTimeout(resolve, 260));
    const filename = exportSingleTaskExcel(task);
    setLastExport(`Saved task Excel sheet: ${filename}`);
    setExporting("");
  };

  return (
    <div className="space-y-5">
      {/* Header + Export Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Approve, reject, or export tasks submitted from the User Dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={filtered.length === 0 || Boolean(exporting)}
            onClick={handleExportExcel}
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
            disabled={filtered.length === 0 || Boolean(exporting)}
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

      {/* Confirmation Banner */}
      {lastExport && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <FontAwesomeIcon
              icon={faCheckCircle}
              className="text-emerald-600 dark:text-emerald-400"
            />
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

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "Pending", label: "Pending Approval" },
            { id: "Approved", label: "Approved" },
            { id: "Rejected", label: "Rejected" },
            { id: "All", label: "All Tasks" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search task, user, category..."
            className="w-full pl-8 pr-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Tasks List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No matching tasks found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Switch filter tabs or wait for users to submit tasks.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((task) => {
            const approval = task.approvalStatus || "Pending";
            const meta = BADGE_META[approval] || BADGE_META.Pending;
            const isRowExporting = exporting === task.id;
            return (
              <div
                key={task.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white break-words">
                        {task.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.style}`}
                      >
                        <FontAwesomeIcon icon={meta.icon} />
                        {meta.label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {task.status}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        User:{" "}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {task.ownerName || "User"}
                        </strong>{" "}
                        ({task.ownerEmail || "—"})
                      </span>
                      <span>
                        Category: <strong>{task.category}</strong>
                      </span>
                      <span>
                        Priority: <strong>{task.priority}</strong>
                      </span>
                      <span>
                        Due: <strong>{task.dueDate || "—"}</strong>
                      </span>
                    </div>

                    {task.adminNote && (
                      <div className="mt-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                        <strong>Admin Note:</strong> {task.adminNote}
                      </div>
                    )}
                  </div>

                  {/* Admin Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(exporting)}
                      onClick={() => handleExportSingle(task)}
                      title="Download this task as Excel (.xlsx)"
                      className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      {isRowExporting ? (
                        <ButtonSpinner />
                      ) : (
                        <FontAwesomeIcon icon={faDownload} className="text-[11px]" />
                      )}
                      .xlsx
                    </button>

                    {approval !== "Approved" && (
                      <button
                        type="button"
                        onClick={() => openAdminActionModal("approve", task)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faCircleCheck} /> Approve
                      </button>
                    )}

                    {approval !== "Rejected" && (
                      <button
                        type="button"
                        onClick={() => openAdminActionModal("reject", task)}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faCircleXmark} /> Reject
                      </button>
                    )}

                    {approval !== "Pending" && (
                      <button
                        type="button"
                        onClick={() => resetTaskApproval(task.id)}
                        title="Move back to Pending Approval"
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faRotateLeft} /> Pending
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openAdminActionModal("delete", task)}
                      title="Delete task"
                      aria-label="Delete task"
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition flex items-center justify-center cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminApprovals;
