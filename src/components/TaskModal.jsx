import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFloppyDisk,
  faPenToSquare,
  faPlus,
  faTrashCan,
  faTriangleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "./LoadingSpinner";

function buildInitialForm(modal) {
  const today = new Date().toISOString().split("T")[0];
  if (modal?.type === "edit" && modal.task) {
    return {
      title: modal.task.title || "",
      description: modal.task.description || "",
      category: modal.task.category || "Personal",
      priority: modal.task.priority || "Medium",
      status: modal.task.status || "Pending",
      startDate: modal.task.startDate || today,
      dueDate: modal.task.dueDate || today,
    };
  }
  const date = modal?.defaultDate || today;
  return {
    title: "",
    description: "",
    category: "Personal",
    priority: "Medium",
    status: "Pending",
    startDate: date,
    dueDate: date,
  };
}

function TaskFormBody({ modal, onClose }) {
  const { categories, addTask, updateTask } = useTasks();
  const [form, setForm] = useState(() => buildInitialForm(modal));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEdit = modal.type === "edit";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "title" && value.trim()) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 350));

    if (isEdit && modal.task) {
      updateTask(modal.task.id, form);
    } else {
      addTask(form);
    }
    setSubmitting(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={isEdit ? faPenToSquare : faPlus} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {isEdit ? "Edit Task" : "Add New Task"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEdit
                ? "Update the details for this task and save changes."
                : "Fill in the details below to create a new task."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          Task Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          autoFocus
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Prepare project presentation"
          className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition"
        />
        {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Add notes or steps for this task (optional)..."
          className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition resize-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Priority
          </label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Status
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
        {isEdit
          ? "Note: Saving edits will re-submit this task to the Admin Panel for approval."
          : "Note: New tasks are sent to the Admin Panel for approval before completion."}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Start Date
          </label>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Due Date
          </label>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white text-sm font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer"
        >
          {submitting ? (
            <ButtonSpinner />
          ) : (
            <FontAwesomeIcon icon={isEdit ? faFloppyDisk : faPlus} />
          )}
          {submitting
            ? isEdit
              ? "Saving..."
              : "Adding..."
            : isEdit
              ? "Save Changes"
              : "Add Task"}
        </button>
      </div>
    </form>
  );
}

function DeleteConfirmBody({ modal, onClose }) {
  const { deleteTask, clearCompletedTasks, stats } = useTasks();
  const [submitting, setSubmitting] = useState(false);
  const isClearAll = modal.type === "clearCompleted";
  const task = modal.task;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 320));
    if (isClearAll) {
      clearCompletedTasks();
    } else if (task) {
      deleteTask(task.id);
    }
    setSubmitting(false);
    onClose();
  };

  return (
    <form onSubmit={handleConfirm} className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={faTriangleExclamation} className="text-lg" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {isClearAll ? "Clear Completed Tasks?" : "Delete Task?"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              This action cannot be undone.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      {isClearAll ? (
        <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 p-3.5 text-sm text-rose-800 dark:text-rose-200">
          Are you sure you want to permanently remove all{" "}
          <strong>{stats.completed}</strong> completed task
          {stats.completed === 1 ? "" : "s"}?
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
            {task?.title}
          </p>
          {task?.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>Category: {task?.category}</span>
            <span>•</span>
            <span>Priority: {task?.priority}</span>
            {task?.dueDate && (
              <>
                <span>•</span>
                <span>Due: {task.dueDate}</span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          autoFocus
          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-70 text-white text-sm font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer"
        >
          {submitting ? <ButtonSpinner /> : <FontAwesomeIcon icon={faTrashCan} />}
          {submitting ? "Deleting..." : isClearAll ? "Delete All" : "Delete Task"}
        </button>
      </div>
    </form>
  );
}

function TaskModal() {
  const { taskModal, closeTaskModal } = useTasks();

  useEffect(() => {
    if (!taskModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeTaskModal();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [taskModal, closeTaskModal]);

  const modalKey = taskModal
    ? `${taskModal.type}_${taskModal.task?.id || taskModal.defaultDate || "new"}`
    : "closed";

  return (
    <AnimatePresence>
      {taskModal && (
        <motion.div
          key="task-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeTaskModal}
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            key={modalKey}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              taskModal.type === "delete" || taskModal.type === "clearCompleted"
                ? "max-w-md"
                : "max-w-lg"
            } max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl`}
          >
            {taskModal.type === "delete" || taskModal.type === "clearCompleted" ? (
              <DeleteConfirmBody modal={taskModal} onClose={closeTaskModal} />
            ) : (
              <TaskFormBody modal={taskModal} onClose={closeTaskModal} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TaskModal;
