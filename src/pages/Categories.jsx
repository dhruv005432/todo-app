import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFloppyDisk,
  faFolderOpen,
  faPenToSquare,
  faPlus,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

const SWATCH_COLORS = ["#2563eb", "#0284c7", "#7c3aed", "#ea580c", "#16a34a", "#e11d48", "#475569"];

function Categories() {
  const {
    categories,
    tasks,
    addCategory,
    updateCategory,
    deleteCategory,
    setCategoryFilter,
    navigate,
  } = useTasks();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#2563eb");
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setName("");
    setDescription("");
    setColor("#2563eb");
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      updateCategory(editingId, { name, description, color });
      resetForm();
    } else {
      const ok = addCategory({ name, description, color });
      if (ok) resetForm();
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || "");
    setColor(cat.color || "#2563eb");
  };

  const openTasksForCategory = (catName) => {
    setCategoryFilter(catName);
    navigate("tasks");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Categories
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Organize tasks into Personal, Work, Education, Shopping, and custom groups.
        </p>
      </div>

      {/* Add / Edit Category Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Category" : "Create New Category"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} /> Cancel
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name (e.g., Fitness)"
            className="px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Color:</span>
            {SWATCH_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Select color ${c}`}
                className={`w-6 h-6 rounded-full transition cursor-pointer ${
                  color === c ? "ring-2 ring-offset-2 ring-blue-500 scale-110" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <FontAwesomeIcon icon={editingId ? faFloppyDisk : faPlus} />
            {editingId ? "Update Category" : "Add Category"}
          </button>
        </div>
      </form>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = tasks.filter((t) => t.category === cat.name).length;
          const done = tasks.filter(
            (t) => t.category === cat.name && t.status === "Completed"
          ).length;

          return (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-xl text-white flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: cat.color }}
                  >
                    <FontAwesomeIcon icon={faFolderOpen} />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      aria-label="Edit category"
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
                    </button>
                    {cat.name !== "Other" && (
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        aria-label="Delete category"
                        className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {cat.description || "Custom task category"}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  <strong className="text-slate-800 dark:text-slate-200">{count}</strong> task
                  {count === 1 ? "" : "s"} · {done} done
                </span>
                <button
                  type="button"
                  onClick={() => openTasksForCategory(cat.name)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  View Tasks →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Categories;
