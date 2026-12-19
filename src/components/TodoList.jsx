import { AnimatePresence } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClipboardCheck } from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import TodoItem from "./TodoItem";

function TodoList({ items, compact = false, showRestoreButton = false, emptyMessage }) {
  const { filteredTasks } = useTasks();
  const list = items ?? filteredTasks;

  if (list.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <FontAwesomeIcon icon={faClipboardCheck} className="text-xl" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          No tasks found
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {emptyMessage || "Add a new task or adjust your filters to see results."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <AnimatePresence mode="popLayout">
        {list.map((task) => (
          <TodoItem
            key={task.id}
            task={task}
            compact={compact}
            showRestoreButton={showRestoreButton}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

export default TodoList;
