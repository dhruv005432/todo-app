import { motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDay,
  faCheck,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faLock,
  faPenToSquare,
  faRotateLeft,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

const APPROVAL_STYLES = {
  Pending: {
    label: "Pending Approval",
    icon: faClock,
    classes:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
  },
  Approved: {
    label: "Approved",
    icon: faCircleCheck,
    classes:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
  },
  Rejected: {
    label: "Rejected",
    icon: faCircleXmark,
    classes:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900",
  },
};

const PRIORITY_STYLES = {
  High: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900",
  Medium:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
};

const STATUS_STYLES = {
  Pending:
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  "In Progress":
    "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
  Completed:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
};

function TodoItem({ task, compact = false, showRestoreButton = false }) {
  const {
    categories,
    todayStr,
    toggleTaskComplete,
    openEditTaskModal,
    openDeleteTaskModal,
  } = useTasks();

  const isCompleted = task.status === "Completed";
  const approvalStatus = task.approvalStatus || "Pending";
  const isApproved = approvalStatus === "Approved";
  const approvalMeta = APPROVAL_STYLES[approvalStatus] || APPROVAL_STYLES.Pending;
  const isOverdue = !isCompleted && task.dueDate && task.dueDate < todayStr;
  const catObj = categories.find((c) => c.name === task.category);
  const catColor = catObj?.color || "#2563eb";

  const handleEdit = () => {
    openEditTaskModal(task);
  };

  const handleDelete = () => {
    openDeleteTaskModal(task);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={`group bg-white dark:bg-slate-900 border rounded-2xl ${
        compact ? "p-3.5" : "p-4"
      } shadow-xs transition hover:border-blue-300 dark:hover:border-blue-700 ${
        isCompleted
          ? "border-slate-200/80 dark:border-slate-800 opacity-85"
          : isOverdue
            ? "border-rose-200 dark:border-rose-900/70"
            : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Complete Checkbox */}
        <button
          type="button"
          onClick={() => toggleTaskComplete(task.id)}
          title={
            !isApproved
              ? approvalStatus === "Rejected"
                ? "Rejected by Admin — edit to re-submit"
                : "Awaiting Admin approval before completion"
              : isCompleted
                ? "Mark task as pending"
                : "Mark task as complete"
          }
          aria-label={isCompleted ? "Mark task as pending" : "Mark task as complete"}
          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
            isCompleted
              ? "bg-emerald-500 border-emerald-500 text-white"
              : !isApproved
                ? "bg-slate-100 border-slate-300 text-slate-400 dark:bg-slate-800 dark:border-slate-700"
                : "border-slate-300 dark:border-slate-600 hover:border-blue-600"
          }`}
        >
          {isCompleted ? (
            <FontAwesomeIcon icon={faCheck} className="text-xs" />
          ) : !isApproved ? (
            <FontAwesomeIcon icon={faLock} className="text-[10px]" />
          ) : null}
        </button>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h4
              className={`text-sm font-semibold break-words ${
                isCompleted
                  ? "line-through text-slate-400 dark:text-slate-500"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              {task.title}
            </h4>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
              {showRestoreButton ? (
                <button
                  type="button"
                  onClick={() => toggleTaskComplete(task.id)}
                  title="Restore task"
                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 transition flex items-center gap-1 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faRotateLeft} /> Restore
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEdit}
                  title="Edit task"
                  aria-label="Edit task"
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition flex items-center justify-center cursor-pointer"
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="text-sm" />
                </button>
              )}

              <button
                type="button"
                onClick={handleDelete}
                title="Delete task"
                aria-label="Delete task"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition flex items-center justify-center cursor-pointer"
              >
                <FontAwesomeIcon icon={faTrashCan} className="text-sm" />
              </button>
            </div>
          </div>

          {!compact && task.description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Badges Row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: catColor }}
              />
              {task.category}
            </span>

            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
              }`}
            >
              {task.priority}
            </span>

            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                STATUS_STYLES[task.status] || STATUS_STYLES.Pending
              }`}
            >
              {task.status}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${approvalMeta.classes}`}
            >
              <FontAwesomeIcon icon={approvalMeta.icon} className="text-[10px]" />
              {approvalMeta.label}
            </span>

            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                  isOverdue
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <FontAwesomeIcon icon={faCalendarDay} />
                {isOverdue ? `Overdue · ${task.dueDate}` : `Due ${task.dueDate}`}
              </span>
            )}

            {isCompleted && task.completedAt && !compact && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                Done {new Date(task.completedAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {task.adminNote && !compact && (
            <div
              className={`mt-2.5 px-3 py-2 rounded-xl border text-xs ${
                approvalStatus === "Rejected"
                  ? "bg-rose-50/70 border-rose-200 text-rose-700 dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-300"
                  : "bg-emerald-50/70 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-300"
              }`}
            >
              <strong>Admin Note:</strong> {task.adminNote}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default TodoItem;
