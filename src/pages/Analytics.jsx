import {
  faCheckDouble,
  faClock,
  faExclamationTriangle,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import StatCard from "../components/StatCard";

function Analytics() {
  const { tasks, categories, stats } = useTasks();

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (stats.completionRate / 100) * circumference;

  const categoryBreakdown = categories.map((cat) => {
    const items = tasks.filter((t) => t.category === cat.name);
    const done = items.filter((t) => t.status === "Completed").length;
    return { ...cat, total: items.length, done };
  });

  const priorityData = [
    { label: "High", count: tasks.filter((t) => t.priority === "High").length, color: "#e11d48" },
    { label: "Medium", count: tasks.filter((t) => t.priority === "Medium").length, color: "#d97706" },
    { label: "Low", count: tasks.filter((t) => t.priority === "Low").length, color: "#16a34a" },
  ];
  const maxPriority = Math.max(...priorityData.map((p) => p.count), 1);

  const weeklyBars = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const iso = d.toISOString().split("T")[0];
    const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
    const dueCount = tasks.filter((t) => t.dueDate === iso).length;
    const completedCount = tasks.filter(
      (t) => t.completedAt && t.completedAt.startsWith(iso)
    ).length;
    return { label: dayLabel, iso, dueCount, completedCount };
  });
  const maxWeekly = Math.max(
    ...weeklyBars.map((b) => Math.max(b.dueCount, b.completedCount)),
    1
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Analytics &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor task completion, category distribution, and weekly productivity.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={stats.total} icon={faListCheck} color="blue" />
        <StatCard label="Completed" value={stats.completed} icon={faCheckDouble} color="emerald" />
        <StatCard label="Pending" value={stats.pending} icon={faClock} color="amber" />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={faExclamationTriangle}
          color="rose"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Donut */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-center">
          <h2 className="self-start text-sm font-bold text-slate-900 dark:text-white mb-4">
            Completion Rate
          </h2>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                className="dark:stroke-slate-800"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#2563eb"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.completionRate}%
              </div>
              <div className="text-[11px] text-slate-500">Completed</div>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500 text-center">
            {stats.completed} of {stats.total} tasks completed
          </p>
        </div>

        {/* Weekly Productivity Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Last 7 Days Activity
            </h2>
            <div className="flex items-center gap-4 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Due
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Completed
              </span>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-3">
            {weeklyBars.map((bar) => (
              <div key={bar.iso} className="flex-1 flex flex-col items-center gap-2 h-full">
                <div className="flex-1 w-full flex items-end justify-center gap-1.5">
                  <div
                    title={`${bar.dueCount} due`}
                    className="w-3.5 sm:w-5 rounded-t-md bg-blue-500/85 transition-all"
                    style={{
                      height: `${Math.max((bar.dueCount / maxWeekly) * 100, bar.dueCount ? 14 : 4)}%`,
                    }}
                  />
                  <div
                    title={`${bar.completedCount} completed`}
                    className="w-3.5 sm:w-5 rounded-t-md bg-emerald-500 transition-all"
                    style={{
                      height: `${Math.max(
                        (bar.completedCount / maxWeekly) * 100,
                        bar.completedCount ? 14 : 4
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category & Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Tasks by Category
          </h2>
          {categoryBreakdown.map((cat) => {
            const pct = stats.total ? Math.round((cat.total / stats.total) * 100) : 0;
            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {cat.name}
                  </span>
                  <span className="text-slate-500">
                    {cat.done}/{cat.total} done ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Tasks by Priority
          </h2>
          {priorityData.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {item.label} Priority
                </span>
                <span className="text-slate-500">{item.count} tasks</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.round((item.count / maxPriority) * 100)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
