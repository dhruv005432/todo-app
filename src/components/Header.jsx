import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faBell,
  faCheckDouble,
  faMagnifyingGlass,
  faMoon,
  faPlus,
  faSun,
  faUserCircle,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

function Header({ onToggleSidebar }) {
  const {
    activePage,
    navigate,
    searchQuery,
    setSearchQuery,
    stats,
    profile,
    settings,
    updateSettings,
    openAddTaskModal,
  } = useTasks();

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    if (activePage !== "tasks" && e.target.value.trim()) {
      navigate("tasks");
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs">
      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile menu + Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-800 transition flex items-center justify-center"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>

          <button
            type="button"
            onClick={() => navigate("dashboard")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <FontAwesomeIcon icon={faCheckDouble} className="text-base" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 dark:text-white leading-tight tracking-tight">
                Task<span className="text-blue-600">Flow</span>
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 leading-none">
                Manage your daily tasks
              </div>
            </div>
          </button>
        </div>

        {/* Center: Global Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search tasks by title, description, or category..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none transition"
          />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openAddTaskModal()}
            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} />
            <span className="hidden sm:inline">Add Task</span>
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
            }
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-amber-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 transition flex items-center justify-center"
          >
            <FontAwesomeIcon icon={settings.theme === "dark" ? faSun : faMoon} />
          </button>

          <button
            type="button"
            onClick={() => navigate("notifications")}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 transition flex items-center justify-center"
          >
            <FontAwesomeIcon icon={faBell} />
            {stats.unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900">
                {stats.unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("profile")}
            aria-label="User profile"
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <FontAwesomeIcon
              icon={faUserCircle}
              className="text-2xl text-blue-600 dark:text-blue-400"
            />
            <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200 max-w-30 truncate">
              {profile.fullName}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
