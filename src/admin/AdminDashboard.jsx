import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faListCheck,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import StatCard from "../components/StatCard";

function AdminDashboard() {
  const { tasks, stats, navigateAdmin, openAdminActionModal } = useTasks();

  const pendingTasks = tasks
    .filter((t) => (t.approvalStatus || "Pending") === "Pending")
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
            Admin Control Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold">
            Task Approval Overview
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            {stats.pendingApproval === 0
              ? "All submitted user tasks have been reviewed."
              : `${stats.pendingApproval} task${stats.pendingApproval === 1 ? "" : "s"} waiting for your approval.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateAdmin("approvals")}
          className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition flex items-center gap-2 self-start sm:self-center shrink-0 cursor-pointer"
        >
          Review Queue <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          label="Pending Approval"
          value={stats.pendingApproval}
          subtitle="Needs review"
          icon={faClock}
          color="amber"
          onClick={() => navigateAdmin("approvals")}
        />
        <StatCard
          label="Approved Tasks"
          value={stats.approvedCount}
          subtitle="Cleared for users"
          icon={faCircleCheck}
          color="emerald"
          onClick={() => navigateAdmin("approved")}
        />
        <StatCard
          label="Rejected Tasks"
          value={stats.rejectedCount}
          subtitle="Sent back"
          icon={faCircleXmark}
          color="rose"
          onClick={() => navigateAdmin("rejected")}
        />
        <StatCard
          label="Total Tasks"
          value={stats.total}
          subtitle={`${stats.completed} completed`}
          icon={faListCheck}
          color="blue"
          onClick={() => navigateAdmin("approvals")}
        />
        <StatCard
          label="Registered Users"
          value={stats.totalUsers}
          subtitle="Active accounts"
          icon={faUsers}
          color="violet"
          onClick={() => navigateAdmin("users")}
        />
      </div>

      {/* Pending Review Queue */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Pending Approval Queue
          </h2>
          <button
            type="button"
            onClick={() => navigateAdmin("approvals")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            View all →
          </button>
        </div>

        {pendingTasks.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
            <FontAwesomeIcon
              icon={faCircleCheck}
              className="text-2xl text-emerald-500 mb-2"
            />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No pending tasks to approve
            </p>
            <p className="text-xs text-slate-500 mt-1">
              When users add or edit tasks from the User Dashboard, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {task.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      Pending Approval
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    By <strong>{task.ownerName || "User"}</strong> ({task.ownerEmail || "—"}) ·{" "}
                    {task.category} · {task.priority} Priority · Due {task.dueDate || "—"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openAdminActionModal("approve", task)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faCircleCheck} /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => openAdminActionModal("reject", task)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faCircleXmark} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
