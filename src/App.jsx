import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TaskProvider, useTasks } from "./context/TaskContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Footer from "./components/footer";
import TaskModal from "./components/TaskModal";
import LoadingSpinner from "./components/LoadingSpinner";
import AdminLayout from "./admin/AdminLayout";
import AdminAuth from "./admin/AdminAuth";

import Dashboard from "./pages/Dashboard";
import MyTasks from "./pages/MyTasks";
import Completed from "./pages/Completed";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import Categories from "./pages/Categories";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import Login from "./pages/Login";

const PAGES = {
  dashboard: Dashboard,
  tasks: MyTasks,
  completed: Completed,
  calendar: Calendar,
  analytics: Analytics,
  categories: Categories,
  profile: Profile,
  settings: Settings,
  notifications: Notifications,
  login: Login,
};

function ToastBanner({ toast }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className={`fixed bottom-5 right-5 z-[60] px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium text-white ${
            toast.tone === "success"
              ? "bg-emerald-600"
              : toast.tone === "warning"
                ? "bg-amber-600"
                : "bg-blue-600"
          }`}
        >
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppShell() {
  const { activePage, authUser, authPortal, toast, isAppLoading, loadingMessage, isPageLoading } =
    useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Full-screen branded spinner on app boot / login / register / logout
  const globalSpinner = (
    <AnimatePresence>
      {isAppLoading && <LoadingSpinner key="global-spinner" fullScreen message={loadingMessage} />}
    </AnimatePresence>
  );

  // Show completely separate Admin Login/Register OR User Login/Register until signed in
  if (!authUser?.isLoggedIn) {
    if (authPortal === "admin") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 flex flex-col justify-center px-4 py-8">
          <motion.div
            key="admin-auth"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            <AdminAuth />
          </motion.div>
          {globalSpinner}
          <ToastBanner toast={toast} />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-sky-100/70 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/60 text-slate-900 dark:text-slate-100 flex flex-col justify-center px-4 py-8">
        <motion.div
          key="user-auth"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full"
        >
          <Login />
        </motion.div>
        {globalSpinner}
        <ToastBanner toast={toast} />
      </div>
    );
  }

  // Separate Admin Panel shell when logged in as Admin
  if (authUser?.role === "admin") {
    return (
      <>
        <AdminLayout />
        {globalSpinner}
        <ToastBanner toast={toast} />
      </>
    );
  }

  const ActiveComponent = PAGES[activePage] || Dashboard;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header onToggleSidebar={() => setSidebarOpen((v) => !v)} />

      <div className="flex-1 flex w-full">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 min-w-0 flex flex-col">
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {isPageLoading ? (
              <LoadingSpinner compact message="Loading page..." />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <ActiveComponent />
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <Footer />
        </div>
      </div>

      {/* Global Add / Edit / Delete Task Modal */}
      <TaskModal />

      {/* Full-screen Loading Spinner */}
      {globalSpinner}

      {/* Toast Notification */}
      <ToastBanner toast={toast} />
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <AppShell />
    </TaskProvider>
  );
}

export default App;
