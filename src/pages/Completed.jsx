import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import TodoList from "../components/TodoList";

function Completed() {
  const { tasks, openClearCompletedModal } = useTasks();

  const completedTasks = tasks
    .filter((t) => t.status === "Completed")
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Completed Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review finished work, restore tasks, or clear old items.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-900">
            <FontAwesomeIcon icon={faCircleCheck} />
            {completedTasks.length} Completed
          </span>

          {completedTasks.length > 0 && (
            <button
              type="button"
              onClick={openClearCompletedModal}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faTrashCan} /> Clear All
            </button>
          )}
        </div>
      </div>

      <TodoList
        items={completedTasks}
        showRestoreButton
        emptyMessage="Complete a task from My Tasks to see it archived here."
      />
    </div>
  );
}

export default Completed;
