import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faFileExcel, faPlus } from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";
import TodoFilter from "../components/TodoFilter";
import TodoList from "../components/TodoList";
import { exportTasksExcel } from "../utils/exportExcel";

function MyTasks() {
  const { openAddTaskModal, filteredTasks } = useTasks();
  const [exporting, setExporting] = useState(false);
  const [lastExport, setLastExport] = useState("");

  const handleExportExcel = async () => {
    if (filteredTasks.length === 0) return;
    setExporting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 320));
    const filename = exportTasksExcel(filteredTasks, "My Tasks");
    setLastExport(
      `Saved Excel sheet: ${filename} (${filteredTasks.length} task${filteredTasks.length === 1 ? "" : "s"} + Summary sheet)`
    );
    setExporting(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Click Add Task, Edit, or Delete to open each dedicated form, or export to Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center shrink-0">
          <button
            type="button"
            disabled={filteredTasks.length === 0 || exporting}
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm flex items-center gap-2 transition cursor-pointer"
          >
            {exporting ? <ButtonSpinner /> : <FontAwesomeIcon icon={faFileExcel} />}
            {exporting ? "Creating Excel..." : "Export Excel (.xlsx)"}
          </button>

          <button
            type="button"
            onClick={() => openAddTaskModal()}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} /> Add New Task
          </button>
        </div>
      </div>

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

      <TodoFilter />
      <TodoList />
    </div>
  );
}

export default MyTasks;
