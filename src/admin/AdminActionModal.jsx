import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleXmark,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";

function AdminActionBody({ modal, onClose }) {
  const { approveTask, rejectTask, deleteTask } = useTasks();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { type, task } = modal;
  const isApprove = type === "approve";
  const isReject = type === "reject";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    if (isApprove) {
      approveTask(task.id, note);
    } else if (isReject) {
      rejectTask(task.id, note);
    } else {
      deleteTask(task.id);
    }
    setSubmitting(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isApprove
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
                : "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
            }`}
          >
            <FontAwesomeIcon
              icon={isApprove ? faCircleCheck : isReject ? faCircleXmark : faTrashCan}
              className="text-lg"
            />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {isApprove
                ? "Approve Task?"
                : isReject
                  ? "Reject Task?"
                  : "Delete Task?"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isApprove
                ? "The user will be notified and allowed to complete this task."
                : isReject
                  ? "The user will see your reason and can edit to re-submit."
                  : "This permanently removes the task from the system."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      {/* Task Preview */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
          {task?.title}
        </p>
        {task?.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{task.description}</p>
        )}
        <div className="pt-1 flex flex-wrap gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>User: {task?.ownerName || "User"}</span>
          <span>•</span>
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

      {/* Optional Note / Rejection Reason */}
      {(isApprove || isReject) && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {isApprove ? "Admin Note (Optional)" : "Reason for Rejection"}
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isApprove
                ? "e.g., Looks good, proceed as planned."
                : "e.g., Please add more detail or update the due date."
            }
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none resize-none"
          />
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2">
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
          className={`px-5 py-2.5 rounded-xl disabled:opacity-70 text-white text-sm font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer ${
            isApprove
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-rose-600 hover:bg-rose-700"
          }`}
        >
          {submitting ? (
            <ButtonSpinner />
          ) : (
            <FontAwesomeIcon
              icon={isApprove ? faCircleCheck : isReject ? faCircleXmark : faTrashCan}
            />
          )}
          {submitting
            ? isApprove
              ? "Approving..."
              : isReject
                ? "Rejecting..."
                : "Deleting..."
            : isApprove
              ? "Approve Task"
              : isReject
                ? "Reject Task"
                : "Delete Task"}
        </button>
      </div>
    </form>
  );
}

function AdminActionModal() {
  const { adminActionModal, closeAdminActionModal } = useTasks();

  useEffect(() => {
    if (!adminActionModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeAdminActionModal();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [adminActionModal, closeAdminActionModal]);

  return (
    <AnimatePresence>
      {adminActionModal && (
        <motion.div
          key="admin-modal-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAdminActionModal}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            key={`${adminActionModal.type}_${adminActionModal.task?.id}`}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl"
          >
            <AdminActionBody modal={adminActionModal} onClose={closeAdminActionModal} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AdminActionModal;
