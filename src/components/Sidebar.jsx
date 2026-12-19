import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faCalendarDays,
  faChartLine,
  faCircleCheck,
  faFolderOpen,
  faGear,
  faHouse,
  faListCheck,
  faRightFromBracket,
  faRightToBracket,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: faHouse },
  { id: "tasks", label: "My Tasks", icon: faListCheck },
  { id: "completed", label: "Completed Tasks", icon: faCircleCheck },
  { id: "calendar", label: "Calendar", icon: faCalendarDays },
  { id: "analytics", label: "Analytics", icon: faChartLine },
  { id: "categories", label: "Categories", icon: faFolderOpen },
  { id: "notifications", label: "Notifications", icon: faBell },
  { id: "profile", label: "Profile", icon: faUser },
  { id: "settings", label: "Settings", icon: faGear },
];

function Sidebar({ isOpen, onClose }) {
  const { activePage, navigate, stats, authUser, logout, isSupabaseConfigured } = useTasks();

  const handleNav = (id) => {
    navigate(id);
    onClose?.();
  };

  const sidebarBody = (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Mobile Close Header */}
      <div className="lg:hidden h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <span className="font-bold text-slate-900 dark:text-white text-lg">
          Task<span className="text-blue-600">Flow</span> Menu
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Navigation
        </p>

        {NAV_ITEMS.map((item) => {
          const active = activePage === item.id;
          const badge =
            item.id === "tasks"
              ? stats.pending + stats.inProgress
              : item.id === "completed"
                ? stats.completed
                : item.id === "notifications"
                  ? stats.unreadNotifications
                  : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400"
              }`}
            >
              <span className="flex items-center gap-3">
                <FontAwesomeIcon
                  icon={item.icon}
                  className={`w-4 text-center ${active ? "text-white" : "text-slate-400"}`}
                />
                {item.label}
              </span>
              {badge > 0 && (
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    active
                      ? "bg-white/25 text-white"
                      : item.id === "notifications"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Storage Badge & Auth Action */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Storage Mode
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
            <span
              className={`w-2 h-2 rounded-full ${
                isSupabaseConfigured ? "bg-emerald-500" : "bg-blue-500"
              }`}
            />
            {isSupabaseConfigured ? "Supabase Connected" : "Local Storage Active"}
          </div>
        </div>

        {authUser?.isLoggedIn ? (
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition"
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="w-4 text-center" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleNav("login")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
          >
            <FontAwesomeIcon icon={faRightToBracket} className="w-4 text-center" />
            Login / Register
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-[calc(100vh-4rem)] sticky top-16">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-[82vw] h-full shadow-xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
