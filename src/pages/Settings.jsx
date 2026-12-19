import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faDatabase,
  faGlobe,
  faMoon,
  faRotateRight,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <div>
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition cursor-pointer shrink-0 ${
          checked ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function Settings() {
  const { settings, updateSettings, resetDemoData, isSupabaseConfigured } = useTasks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize theme, notifications, language, and storage preferences.
        </p>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <FontAwesomeIcon
            icon={settings.theme === "dark" ? faMoon : faSun}
            className="text-blue-600"
          />
          Appearance
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm">
          {[
            { id: "light", label: "Light Mode", icon: faSun },
            { id: "dark", label: "Dark Mode", icon: faMoon },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateSettings({ theme: opt.id })}
              className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                settings.theme === opt.id
                  ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                  : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              <FontAwesomeIcon icon={opt.icon} />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
          <FontAwesomeIcon icon={faBell} className="text-blue-600" />
          Notification Preferences
        </div>

        <ToggleRow
          label="Enable Notifications"
          description="Receive in-app updates when tasks change."
          checked={settings.notificationsEnabled}
          onChange={(v) => updateSettings({ notificationsEnabled: v })}
        />
        <ToggleRow
          label="Due Date Alerts"
          description="Highlight tasks approaching or past their deadline."
          checked={settings.dueReminders}
          onChange={(v) => updateSettings({ dueReminders: v })}
        />
        <ToggleRow
          label="Completed Task Alerts"
          description="Add a notification entry whenever you finish a task."
          checked={settings.completedAlerts}
          onChange={(v) => updateSettings({ completedAlerts: v })}
        />
      </div>

      {/* Language & Storage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <FontAwesomeIcon icon={faGlobe} className="text-blue-600" />
            Language Preference
          </div>
          <select
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500"
          >
            <option value="en">English</option>
            <option value="gu">ગુજરાતી (Gujarati)</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <FontAwesomeIcon icon={faDatabase} className="text-blue-600" />
            Data &amp; Backend
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Status:{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {isSupabaseConfigured
                ? "Supabase Cloud Connected"
                : "Local Storage (add .env keys for Supabase)"}
            </strong>
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <FontAwesomeIcon icon={faRotateRight} /> Restore Sample Tasks
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
