import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarAlt, faEnvelope, faFloppyDisk, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

function Profile() {
  const { profile, updateProfile, stats, isSupabaseConfigured } = useTasks();
  const [form, setForm] = useState({
    fullName: profile.fullName || "",
    email: profile.email || "",
    role: profile.role || "",
    bio: profile.bio || "",
  });

  const initials = (form.fullName || "TF")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details and account information.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-white text-3xl font-bold flex items-center justify-center shadow-md">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {profile.fullName}
            </h2>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{profile.role}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-left text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon icon={faEnvelope} className="text-slate-400 w-4" />
              <span className="truncate">{profile.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon icon={faCalendarAlt} className="text-slate-400 w-4" />
              <span>Joined {profile.joinedAt}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon icon={faShieldHalved} className="text-slate-400 w-4" />
              <span>{isSupabaseConfigured ? "Supabase Auth" : "Local Profile Mode"}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div className="text-xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-[11px] text-slate-500">Total Tasks</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div className="text-xl font-bold text-emerald-600">{stats.completed}</div>
              <div className="text-[11px] text-slate-500">Completed</div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Account Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Role / Title
            </label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Bio
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faFloppyDisk} /> Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Profile;
