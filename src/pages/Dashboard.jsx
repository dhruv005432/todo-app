import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBell,
  faCalendarDays,
  faChartLine,
  faCheckCircle,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faFileExcel,
  faFolderOpen,
  faListCheck,
  faPlus,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";
import StatCard from "../components/StatCard";
import TodoList from "../components/TodoList";
import { exportTasksExcel } from "../utils/exportExcel";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const {
    tasks,
    categories,
    notifications,
    stats,
    todayStr,
    profile,
    navigate,
    openAddTaskModal,
    setStatusFilter,
    setCategoryFilter,
  } = useTasks();

  const [recentTab, setRecentTab] = useState("All");
  const [exporting, setExporting] = useState(false);
  const [exportBanner, setExportBanner] = useState("");
  const [greeting] = useState(getGreeting);

  const todayFormatted = useMemo(() => {
    const base = new Date(`${todayStr}T00:00:00`);
    return base.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [todayStr]);

  const firstName = (profile.fullName || "User").trim().split(/\s+/)[0];

  const openFilteredTasks = (status) => {
    setCategoryFilter("All");
    setStatusFilter(status);
    navigate("tasks");
  };

  const openCategoryTasks = (catName) => {
    setStatusFilter("All");
    setCategoryFilter(catName);
    navigate("tasks");
  };

  const handleExportExcel = async () => {
    if (tasks.length === 0) return;
    setExporting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 320));
    const filename = exportTasksExcel(tasks, "Dashboard Tasks");
    setExportBanner(
      `Saved Excel sheet: ${filename} (${tasks.length} task${tasks.length === 1 ? "" : "s"} + Summary sheet)`
    );
    setExporting(false);
  };

  const recentTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      const approval = t.approvalStatus || "Pending";
      if (recentTab === "Awaiting Approval") return approval === "Pending";
      if (recentTab === "Approved") return approval === "Approved";
      if (recentTab === "Rejected") return approval === "Rejected";
      return true;
    });
    return [...filtered]
      .sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""))
      .slice(0, 5);
  }, [tasks, recentTab]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== "Completed" && t.dueDate)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const weeklyActivity = useMemo(() => {
    const base = new Date(`${todayStr}T00:00:00`);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() - (6 - i));
      const iso = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const dueCount = tasks.filter((t) => t.dueDate === iso).length;
      const doneCount = tasks.filter(
        (t) => t.completedAt && t.completedAt.startsWith(iso)
      ).length;
      return { iso, label, dueCount, doneCount };
    });
  }, [tasks, todayStr]);

  const maxWeekly = Math.max(
    ...weeklyActivity.map((d) => Math.max(d.dueCount, d.doneCount)),
    1
  );

  const categorySummary = useMemo(() => {
    return categories
      .map((cat) => {
        const items = tasks.filter((t) => t.category === cat.name);
        const done = items.filter((t) => t.status === "Completed").length;
        return { ...cat, total: items.length, done };
      })
      .sort((a, b) => b.total - a.total);
  }, [categories, tasks]);

  const recentNotifications = notifications.slice(0, 4);

  // SVG Donut ring metrics
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (stats.completionRate / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* 1. Hero Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 text-white p-6 sm:p-7 shadow-md"
      >
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -right-4 bottom-0 w-32 h-32 rounded-full bg-sky-300/15 pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wide">
              <FontAwesomeIcon icon={faCalendarDays} />
              {todayFormatted}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {greeting}, {firstName}!
            </h1>
            <p className="text-sm text-blue-50/95 max-w-xl">
              {stats.total === 0
                ? "Your dashboard is fresh and ready. Click “Add Task” to create and submit your first task for Admin approval."
                : `${stats.today} task${stats.today === 1 ? "" : "s"} due today · ${stats.pendingApproval} awaiting Admin approval · ${stats.completionRate}% overall completion.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openAddTaskModal()}
              className="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-sm font-semibold shadow-sm flex items-center gap-2 transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} /> Add Task
            </button>

            <button
              type="button"
              disabled={tasks.length === 0 || exporting}
              onClick={handleExportExcel}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm flex items-center gap-2 transition cursor-pointer"
            >
              {exporting ? <ButtonSpinner /> : <FontAwesomeIcon icon={faFileExcel} />}
              {exporting ? "Saving..." : "Export Excel"}
            </button>

            <button
              type="button"
              onClick={() => openFilteredTasks("All")}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              My Tasks <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Export Confirmation Banner */}
      {exportBanner && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <FontAwesomeIcon
              icon={faCheckCircle}
              className="text-emerald-600 dark:text-emerald-400"
            />
            {exportBanner}
          </span>
          <button
            type="button"
            onClick={() => setExportBanner("")}
            className="text-emerald-700 dark:text-emerald-300 font-semibold hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Primary KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          subtitle={`${stats.inProgress} in progress · ${stats.overdue} overdue`}
          icon={faListCheck}
          color="blue"
          onClick={() => openFilteredTasks("All")}
        />
        <StatCard
          label="Pending Approval"
          value={stats.pendingApproval}
          subtitle="Waiting on Admin review"
          icon={faClock}
          color="amber"
          onClick={() => openFilteredTasks("Awaiting Approval")}
        />
        <StatCard
          label="Approved Tasks"
          value={stats.approvedCount}
          subtitle={`${stats.rejectedCount} rejected`}
          icon={faShieldHalved}
          color="violet"
          onClick={() => openFilteredTasks("Approved")}
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          subtitle={`${stats.completionRate}% completion rate`}
          icon={faCircleCheck}
          color="emerald"
          onClick={() => navigate("completed")}
        />
      </div>

      {/* 3. Quick Action Shortcuts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Create New Task",
            desc: "Open task form",
            icon: faPlus,
            tone: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
            action: () => openAddTaskModal(),
          },
          {
            label: "Open Calendar",
            desc: `${stats.today} due today`,
            icon: faCalendarDays,
            tone: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
            action: () => navigate("calendar"),
          },
          {
            label: "View Analytics",
            desc: "Charts & reports",
            icon: faChartLine,
            tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
            action: () => navigate("analytics"),
          },
          {
            label: "Categories",
            desc: `${categories.length} groups`,
            icon: faFolderOpen,
            tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
            action: () => navigate("categories"),
          },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.action}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 text-left transition cursor-pointer"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}
            >
              <FontAwesomeIcon icon={item.icon} />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {item.desc}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* 4. Main Two-Column Dashboard Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column (2/3) */}
        <div className="xl:col-span-2 space-y-6">
          {/* Recent Tasks Card with Filter Tabs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Tasks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track your latest tasks and their Admin approval status.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAddTaskModal()}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faPlus} /> New Task
                </button>
                <button
                  type="button"
                  onClick={() => openFilteredTasks("All")}
                  className="text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
                >
                  View all →
                </button>
              </div>
            </div>

            {/* Mini Approval Filter Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {["All", "Awaiting Approval", "Approved", "Rejected"].map((tab) => {
                const active = recentTab === tab;
                const activeStyle =
                  tab === "Awaiting Approval"
                    ? "bg-amber-500 text-white"
                    : tab === "Approved"
                      ? "bg-emerald-600 text-white"
                      : tab === "Rejected"
                        ? "bg-rose-600 text-white"
                        : "bg-blue-600 text-white";
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRecentTab(tab)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      active
                        ? activeStyle
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <TodoList
              items={recentTasks}
              compact
              emptyMessage={
                recentTab === "All"
                  ? "No tasks added yet. Click “Add Task” to create your first task!"
                  : `No tasks found under “${recentTab}”.`
              }
            />
          </div>

          {/* 7-Day Productivity Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  7-Day Productivity
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tasks due vs. completed over the past week
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Due
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Completed
                </span>
              </div>
            </div>

            <div className="h-40 flex items-end justify-between gap-2 sm:gap-3 pt-2">
              {weeklyActivity.map((day) => {
                const isToday = day.iso === todayStr;
                return (
                  <div
                    key={day.iso}
                    className="flex-1 flex flex-col items-center gap-2 h-full"
                  >
                    <div className="flex-1 w-full flex items-end justify-center gap-1.5">
                      <div
                        title={`${day.dueCount} due on ${day.iso}`}
                        className="w-3 sm:w-5 rounded-t-md bg-blue-500/85 transition-all duration-300"
                        style={{
                          height: `${
                            day.dueCount > 0 ? Math.max((day.dueCount / maxWeekly) * 100, 16) : 5
                          }%`,
                        }}
                      />
                      <div
                        title={`${day.doneCount} completed on ${day.iso}`}
                        className="w-3 sm:w-5 rounded-t-md bg-emerald-500 transition-all duration-300"
                        style={{
                          height: `${
                            day.doneCount > 0
                              ? Math.max((day.doneCount / maxWeekly) * 100, 16)
                              : 5
                          }%`,
                        }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isToday ? "text-blue-600 dark:text-blue-400" : "text-slate-500"
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-5">
          {/* Completion Ring Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Completion Overview
              </h2>
              <button
                type="button"
                onClick={() => navigate("analytics")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Analytics
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    className="dark:stroke-slate-800"
                    strokeWidth="10"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-xl font-bold text-slate-900 dark:text-white">
                    {stats.completionRate}%
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">Done</div>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Pending</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {stats.pending}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">In Progress</span>
                  <span className="font-bold text-blue-600">{stats.inProgress}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Completed</span>
                  <span className="font-bold text-emerald-600">{stats.completed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Rejected</span>
                  <span className="font-bold text-rose-600">{stats.rejectedCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines (Calendar Widget) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Upcoming Deadlines
              </h2>
              <button
                type="button"
                onClick={() => navigate("calendar")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Calendar
              </button>
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No upcoming deadlines scheduled.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {upcomingTasks.map((task) => {
                  const isOverdue = task.dueDate < todayStr;
                  const isToday = task.dueDate === todayStr;
                  return (
                    <li
                      key={task.id}
                      onClick={() => openFilteredTasks("All")}
                      className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 cursor-pointer hover:opacity-80 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {task.category} · {task.priority}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isOverdue
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            : isToday
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {isOverdue ? "Overdue" : isToday ? "Today" : task.dueDate}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Categories Overview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Categories
              </h2>
              <button
                type="button"
                onClick={() => navigate("categories")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2.5">
              {categorySummary.slice(0, 5).map((cat) => {
                const pct = cat.total > 0 ? Math.round((cat.done / cat.total) * 100) : 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openCategoryTasks(cat.name)}
                    className="w-full text-left space-y-1 hover:opacity-85 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <span className="text-slate-500">
                        {cat.done}/{cat.total}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Activity / Notifications Feed */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Recent Activity
                {stats.unreadNotifications > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                    {stats.unreadNotifications} new
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={() => navigate("notifications")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                All alerts
              </button>
            </div>

            {recentNotifications.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No recent activity yet. Updates from Admin approvals will appear here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {recentNotifications.map((item) => {
                  const icon =
                    item.type === "completed"
                      ? faCircleCheck
                      : item.type === "due"
                        ? faCircleXmark
                        : faBell;
                  const tone =
                    item.type === "completed"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
                      : item.type === "due"
                        ? "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                        : "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400";
                  return (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${tone}`}
                      >
                        <FontAwesomeIcon icon={icon} className="text-xs" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {item.message}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
