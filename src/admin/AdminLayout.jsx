import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faGaugeHigh,
  faMoon,
  faRightFromBracket,
  faShieldHalved,
  faSun,
  faUsers,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import LoadingSpinner from "../components/LoadingSpinner";
import AdminActionModal from "./AdminActionModal";
import AdminDashboard from "./AdminDashboard";
import AdminApprovals from "./AdminApprovals";
import AdminUsers from "./AdminUsers";

const ADMIN_NAV = [
  { id: "overview", label: "Overview", icon: faGaugeHigh },
  { id: "approvals", label: "Pending Approvals", icon: faClock },
  { id: "approved", label: "Approved Tasks", icon: faCircleCheck },
  { id: "rejected", label: "Rejected Tasks", icon: faCircleXmark },
  { id: "users", label: "Users", icon: faUsers },
];

function AdminLayout() {
  const {
    adminPage,
    navigateAdmin,
    isAdminPageLoading,
    stats,
    authUser,
    settings,
    updateSettings,
    logout,
  } = useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (id) => {
    navigateAdmin(id);
    setSidebarOpen(false);
  };

  const renderPage = () => {
    if (adminPage === "approvals") {
      return <AdminApprovals key="pending" defaultFilter="Pending" title="Pending Approvals" />;
    }
    if (adminPage === "approved") {
      return <AdminApprovals key="approved" defaultFilter="Approved" title="Approved Tasks" />;
    }
    if (adminPage === "rejected") {
      return <AdminApprovals key="rejected" defaultFilter="Rejected" title="Rejected Tasks" />;
    }
    if (adminPage === "users") {
      return <AdminUsers />;
    }
    return <AdminDashboard />;
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-slate-900 text-slate-100 border-r border-slate-800">
      <div className="lg:hidden h-16 px-4 flex items-center justify-between border-b border-slate-800">
        <span className="font-bold text-white flex items-center gap-2">
          <FontAwesomeIcon icon={faShieldHalved} className="text-indigo-400" />
          Admin Panel
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="w-8 h-8 rounded-lg hover:bg-slate-800 text-slate-400 flex items-center justify-center"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Admin Menu
        </p>

        {ADMIN_NAV.map((item) => {
          const active = adminPage === item.id;
          const badge =
            item.id === "approvals"
              ? stats.pendingApproval
              : item.id === "approved"
                ? stats.approvedCount
                : item.id === "rejected"
                  ? stats.rejectedCount
                  : item.id === "users"
                    ? stats.totalUsers
                    : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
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
                      : item.id === "approvals"
                        ? "bg-amber-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
            Signed in as Admin
          </div>
          <div className="mt-0.5 text-xs text-slate-200 truncate">
            {authUser?.email || "admin@taskflow.app"}
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-950/60 hover:text-rose-300 transition cursor-pointer"
        >
          <FontAwesomeIcon icon={faRightFromBracket} className="w-4 text-center" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Separate Admin Header */}
      <header className="sticky top-0 z-30 h-16 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="lg:hidden w-9 h-9 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 flex items-center justify-center"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin("overview")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <FontAwesomeIcon icon={faShieldHalved} />
            </div>
            <div>
              <div className="text-base font-bold leading-tight">
                TaskFlow <span className="text-indigo-400">Admin Panel</span>
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Task Approval &amp; User Control
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {stats.pendingApproval > 0 && (
            <button
              type="button"
              onClick={() => navigateAdmin("approvals")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold cursor-pointer"
            >
              <FontAwesomeIcon icon={faClock} />
              {stats.pendingApproval} Pending
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
            }
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-slate-800 text-slate-200 hover:bg-slate-700 transition flex items-center justify-center cursor-pointer"
          >
            <FontAwesomeIcon icon={settings.theme === "dark" ? faSun : faMoon} />
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-xs font-semibold text-slate-200 hover:text-rose-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <FontAwesomeIcon icon={faRightFromBracket} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 h-[calc(100vh-4rem)] sticky top-16">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-50 w-72 max-w-[82vw] h-full shadow-2xl">
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {isAdminPageLoading ? (
              <LoadingSpinner compact message="Loading admin view..." />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={adminPage}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
            <span>© 2026 TaskFlow Admin Panel</span>
            <span>Separate Administrative Control Portal</span>
          </footer>
        </div>
      </div>

      <AdminActionModal />
    </div>
  );
}

export default AdminLayout;
