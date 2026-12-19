import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFloppyDisk, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getEmptyForm() {
  const today = getToday();
  return {
    title: "",
    description: "",
    category: "Personal",
    priority: "Medium",
    status: "Pending",
    startDate: today,
    dueDate: today,
  };
}

function TodoForm({ compact = false, onSuccess }) {
  const { categories, addTask, updateTask, editingTask, setEditingTask } = useTasks();
  const [form, setForm] = useState(getEmptyForm);
  const [lastEditId, setLastEditId] = useState(null);
  const [showDetails, setShowDetails] = useState(!compact);
  const [error, setError] = useState("");

  const activeEdit = !compact ? editingTask : null;
  if (activeEdit && activeEdit.id !== lastEditId) {
    setLastEditId(activeEdit.id);
    setForm({
      title: activeEdit.title || "",
      description: activeEdit.description || "",
      category: activeEdit.category || "Personal",
      priority: activeEdit.priority || "Medium",
      status: activeEdit.status || "Pending",
      startDate: activeEdit.startDate || getToday(),
      dueDate: activeEdit.dueDate || getToday(),
    });
    setShowDetails(true);
    setError("");
  } else if (!activeEdit && lastEditId !== null) {
    setLastEditId(null);
    setForm(getEmptyForm());
    setError("");
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "title" && value.trim()) setError("");
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setLastEditId(null);
    setForm(getEmptyForm());
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    if (activeEdit) {
      updateTask(activeEdit.id, form);
      setEditingTask(null);
      setLastEditId(null);
    } else {
      addTask(form);
    }

    setForm(getEmptyForm());
    setError("");
    onSuccess?.();
  };

  const isEditing = Boolean(activeEdit);

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {isEditing ? "Edit Task" : compact ? "Quick Add Task" : "Add New Task"}
        </h3>
        {compact && (
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            {showDetails ? "Hide details" : "More details"}
          </button>
        )}
        {isEditing && (
          <button
            type="button"
            onClick={handleCancelEdit}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
          >
            <FontAwesomeIcon icon={faXmark} /> Cancel
          </button>
        )}
      </div>

      {/* Primary Title Row */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs flex items-center justify-center gap-2 transition shrink-0 cursor-pointer"
        >
          <FontAwesomeIcon icon={isEditing ? faFloppyDisk : faPlus} />
          {isEditing ? "Save Changes" : "Add Task"}
        </button>
      </div>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

      {/* Expanded Details */}
      {showDetails && (
        <div className="space-y-3 pt-1">
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={2}
            placeholder="Task description (optional)..."
            className="w-full px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Priority
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

export default TodoForm;
