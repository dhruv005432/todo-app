import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const TaskContext = createContext(null);

const STORAGE_KEYS = {
  tasks: "taskflow_tasks_v2",
  categories: "taskflow_categories_v1",
  notifications: "taskflow_notifications_v2",
  profile: "taskflow_profile_v1",
  settings: "taskflow_settings_v1",
  auth: "taskflow_auth_v3",
  users: "taskflow_users_v1",
  admins: "taskflow_admins_v1",
};

const ADMIN_DEMO_EMAIL = "admin@taskflow.app";
const ADMIN_DEMO_PASS = "admin123";

const DEFAULT_ADMINS = [
  {
    id: "admin_default",
    fullName: "Super Admin",
    email: ADMIN_DEMO_EMAIL,
    password: ADMIN_DEMO_PASS,
    createdAt: "2026-01-01",
  },
];

const VALID_ADMIN_PAGES = ["overview", "approvals", "approved", "rejected", "users"];

function readAuthPortalFromHash() {
  const hash = window.location.hash.replace("#", "").trim().toLowerCase();
  if (hash === "admin" || hash === "admin-login" || hash === "admin-register") {
    return "admin";
  }
  return "user";
}

const VALID_PAGES = [
  "dashboard",
  "tasks",
  "completed",
  "calendar",
  "analytics",
  "categories",
  "profile",
  "settings",
  "notifications",
  "login",
];

function formatDateOffset(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

function makeId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const DEFAULT_CATEGORIES = [
  { id: "cat_personal", name: "Personal", color: "#2563eb", description: "Daily errands, health, and personal goals" },
  { id: "cat_work", name: "Work", color: "#0284c7", description: "Office projects, meetings, and deadlines" },
  { id: "cat_education", name: "Education", color: "#7c3aed", description: "Courses, React JS study, and assignments" },
  { id: "cat_shopping", name: "Shopping", color: "#ea580c", description: "Groceries, supplies, and wish list items" },
  { id: "cat_other", name: "Other", color: "#475569", description: "Miscellaneous notes and reminders" },
];

function getInitialTasks() {
  const now = new Date().toISOString();
  return [
    {
      id: "task_1",
      title: "Finalize TaskFlow Dashboard UI",
      description: "Review responsive layout for cards, sidebar, and task list on mobile and desktop.",
      category: "Work",
      priority: "High",
      status: "In Progress",
      startDate: formatDateOffset(-1),
      dueDate: formatDateOffset(0),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_2",
      title: "Practice React Hooks & Context API",
      description: "Build custom state management for tasks, categories, and notifications.",
      category: "Education",
      priority: "High",
      status: "Pending",
      startDate: formatDateOffset(0),
      dueDate: formatDateOffset(1),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_3",
      title: "Weekly Grocery Shopping",
      description: "Vegetables, fruits, milk, oats, and coffee beans.",
      category: "Shopping",
      priority: "Medium",
      status: "Pending",
      startDate: formatDateOffset(0),
      dueDate: formatDateOffset(2),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_4",
      title: "Morning Walk & Stretch",
      description: "30-minute walk around the park before starting work.",
      category: "Personal",
      priority: "Low",
      status: "Completed",
      startDate: formatDateOffset(0),
      dueDate: formatDateOffset(0),
      completedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "task_5",
      title: "Plan Supabase Database Schema",
      description: "Define profiles, tasks, categories, and notifications tables with RLS.",
      category: "Work",
      priority: "Medium",
      status: "Completed",
      startDate: formatDateOffset(-2),
      dueDate: formatDateOffset(-1),
      completedAt: new Date(Date.now() - 86400000).toISOString(),
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "task_6",
      title: "Read Tailwind CSS v4 Documentation",
      description: "Explore updated theme tokens and responsive utilities.",
      category: "Education",
      priority: "Low",
      status: "Pending",
      startDate: formatDateOffset(1),
      dueDate: formatDateOffset(4),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function getInitialNotifications() {
  return [
    {
      id: "notif_1",
      type: "due",
      title: "Task due today",
      message: "“Finalize TaskFlow Dashboard UI” is scheduled for completion today.",
      read: false,
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    },
    {
      id: "notif_2",
      type: "completed",
      title: "Task completed",
      message: "You completed “Morning Walk & Stretch”. Great job staying consistent!",
      read: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "notif_3",
      type: "reminder",
      title: "Upcoming deadline",
      message: "“Practice React Hooks & Context API” is due tomorrow.",
      read: true,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

const DEFAULT_PROFILE = {
  fullName: "Dhruv Patel",
  email: "dhruv@taskflow.app",
  role: "TaskFlow User",
  bio: "Organizing daily goals and learning React JS step by step.",
  avatarUrl: "",
  joinedAt: "2026-01-15",
};

const DEFAULT_SETTINGS = {
  theme: "light",
  notificationsEnabled: true,
  dueReminders: true,
  completedAlerts: true,
  language: "en",
  compactMode: false,
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return typeof fallback === "function" ? fallback() : fallback;
    return JSON.parse(raw);
  } catch {
    return typeof fallback === "function" ? fallback() : fallback;
  }
}

function readPageFromHash() {
  const hash = window.location.hash.replace("#", "").trim().toLowerCase();
  return VALID_PAGES.includes(hash) ? hash : "dashboard";
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => loadFromStorage(STORAGE_KEYS.tasks, () => []));
  const [categories, setCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.categories, DEFAULT_CATEGORIES)
  );
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.notifications, () => [])
  );
  const [profile, setProfile] = useState(() => loadFromStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE));
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [authUser, setAuthUser] = useState(() =>
    loadFromStorage(STORAGE_KEYS.auth, {
      isLoggedIn: false,
      role: "user",
      mode: isSupabaseConfigured ? "supabase" : "local",
    })
  );
  const [users, setUsers] = useState(() => loadFromStorage(STORAGE_KEYS.users, () => []));
  const [admins, setAdmins] = useState(() =>
    loadFromStorage(STORAGE_KEYS.admins, DEFAULT_ADMINS)
  );
  const [authPortal, setAuthPortal] = useState(readAuthPortalFromHash);
  const [adminPage, setAdminPage] = useState("overview");
  const [isAdminPageLoading, setIsAdminPageLoading] = useState(false);
  const [adminActionModal, setAdminActionModal] = useState(null);

  const [activePage, setActivePage] = useState(() => {
    const initialAuth = loadFromStorage(STORAGE_KEYS.auth, { isLoggedIn: false });
    if (!initialAuth?.isLoggedIn) return "login";
    const fromHash = readPageFromHash();
    return fromHash === "login" ? "dashboard" : fromHash;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [editingTask, setEditingTask] = useState(null);
  const [taskModal, setTaskModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("Loading TaskFlow...");
  const [isPageLoading, setIsPageLoading] = useState(false);

  // Initial app boot spinner
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsAppLoading(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist slices to Local Storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(authUser));
  }, [authUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.admins, JSON.stringify(admins));
  }, [admins]);

  // Keep authPortal synced with hash when signed out
  useEffect(() => {
    const onHash = () => {
      setAuthPortal(readAuthPortalFromHash());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const openUserAuth = (mode = "login") => {
    const nextHash = mode === "register" ? "register" : "login";
    setAuthPortal("user");
    window.location.hash = nextHash;
  };

  const openAdminAuth = (mode = "login") => {
    const nextHash = mode === "register" ? "admin-register" : "admin-login";
    setAuthPortal("admin");
    window.location.hash = nextHash;
  };

  const navigateAdmin = (page) => {
    const target = VALID_ADMIN_PAGES.includes(page) ? page : "overview";
    if (target === adminPage) return;
    setIsAdminPageLoading(true);
    setAdminPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.clearTimeout(window.__taskflowAdminPageTimer);
    window.__taskflowAdminPageTimer = window.setTimeout(() => setIsAdminPageLoading(false), 260);
  };

  const openAdminActionModal = (type, task) => {
    setAdminActionModal({ type, task });
  };

  const closeAdminActionModal = () => {
    setAdminActionModal(null);
  };

  const upsertUserRecord = (name, email) => {
    if (!email) return;
    const normalized = email.trim().toLowerCase();
    const today = new Date().toISOString().split("T")[0];
    setUsers((prev) => {
      const existing = prev.find((u) => u.email.toLowerCase() === normalized);
      if (existing) {
        return prev.map((u) =>
          u.email.toLowerCase() === normalized
            ? { ...u, fullName: name || u.fullName, lastActive: new Date().toISOString() }
            : u
        );
      }
      return [
        {
          id: makeId("user"),
          fullName: name || normalized.split("@")[0],
          email: email.trim(),
          joinedAt: today,
          lastActive: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  // Sync URL hash navigation (respect auth gate)
  useEffect(() => {
    const onHashChange = () => {
      const next = readPageFromHash();
      if (!authUser?.isLoggedIn) {
        setActivePage("login");
        return;
      }
      setActivePage(next === "login" ? "dashboard" : next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [authUser?.isLoggedIn]);

  const navigate = (page) => {
    if (!authUser?.isLoggedIn && page !== "login") {
      setActivePage("login");
      window.location.hash = "login";
      return;
    }
    const target = VALID_PAGES.includes(page) ? page : "dashboard";
    if (target === activePage) return;
    setIsPageLoading(true);
    setActivePage(target);
    window.location.hash = target;
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.clearTimeout(window.__taskflowPageTimer);
    window.__taskflowPageTimer = window.setTimeout(() => setIsPageLoading(false), 260);
  };

  // --- Task Modal Helpers ---
  const openAddTaskModal = (defaultDate = "") => {
    setTaskModal({ type: "add", defaultDate: defaultDate || formatDateOffset(0) });
  };

  const openEditTaskModal = (task) => {
    setTaskModal({ type: "edit", task });
  };

  const openDeleteTaskModal = (task) => {
    setTaskModal({ type: "delete", task });
  };

  const openClearCompletedModal = () => {
    setTaskModal({ type: "clearCompleted" });
  };

  const closeTaskModal = () => {
    setTaskModal(null);
  };

  const showToast = (message, tone = "info") => {
    setToast({ id: Date.now(), message, tone });
    window.clearTimeout(window.__taskflowToastTimer);
    window.__taskflowToastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const addNotification = (type, title, message) => {
    if (!settings.notificationsEnabled) return;
    if (type === "completed" && !settings.completedAlerts) return;
    if (type === "due" && !settings.dueReminders) return;
    const item = {
      id: makeId("notif"),
      type,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [item, ...prev].slice(0, 50));
  };

  // --- Task CRUD ---
  const addTask = (taskInput) => {
    const now = new Date().toISOString();
    const isAdmin = authUser?.role === "admin";
    const status = taskInput.status || "Pending";
    const newTask = {
      id: makeId("task"),
      title: taskInput.title.trim(),
      description: (taskInput.description || "").trim(),
      category: taskInput.category || "Personal",
      priority: taskInput.priority || "Medium",
      status: isAdmin ? status : status === "Completed" ? "Pending" : status,
      startDate: taskInput.startDate || formatDateOffset(0),
      dueDate: taskInput.dueDate || formatDateOffset(0),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
      ownerName: profile.fullName || "User",
      ownerEmail: authUser?.email || profile.email || "user@taskflow.app",
      approvalStatus: isAdmin ? "Approved" : "Pending",
      adminNote: "",
      reviewedBy: isAdmin ? authUser?.email || ADMIN_DEMO_EMAIL : null,
      reviewedAt: isAdmin ? now : null,
    };
    setTasks((prev) => [newTask, ...prev]);
    addNotification(
      "reminder",
      isAdmin ? "New task added" : "Sent for Admin approval",
      isAdmin
        ? `“${newTask.title}” added to ${newTask.category}.`
        : `“${newTask.title}” has been submitted to Admin Panel for approval.`
    );
    showToast(
      isAdmin ? "Task added & approved!" : "Task submitted for Admin approval!",
      "success"
    );
    return newTask;
  };

  const updateTask = (id, updates) => {
    const now = new Date().toISOString();
    const isAdmin = authUser?.role === "admin";
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextStatus = updates.status ?? task.status;
        const completedAt =
          nextStatus === "Completed"
            ? task.completedAt || now
            : updates.status && updates.status !== "Completed"
              ? null
              : task.completedAt;
        return {
          ...task,
          ...updates,
          status: isAdmin
            ? nextStatus
            : nextStatus === "Completed" && (task.approvalStatus || "Pending") !== "Approved"
              ? "Pending"
              : nextStatus,
          completedAt: isAdmin
            ? completedAt
            : (task.approvalStatus || "Pending") === "Approved"
              ? completedAt
              : null,
          approvalStatus: isAdmin ? task.approvalStatus || "Approved" : "Pending",
          adminNote: isAdmin ? task.adminNote || "" : "",
          reviewedBy: isAdmin ? task.reviewedBy : null,
          reviewedAt: isAdmin ? task.reviewedAt : null,
          updatedAt: now,
        };
      })
    );
    showToast(
      isAdmin ? "Task updated!" : "Task updated and re-submitted for Admin approval!",
      "success"
    );
  };

  const approveTask = (id, note = "") => {
    const now = new Date().toISOString();
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              approvalStatus: "Approved",
              adminNote: note.trim(),
              reviewedBy: authUser?.email || ADMIN_DEMO_EMAIL,
              reviewedAt: now,
              updatedAt: now,
            }
          : task
      )
    );
    if (target) {
      addNotification(
        "completed",
        "Task Approved by Admin",
        note.trim()
          ? `“${target.title}” was approved. Note: ${note.trim()}`
          : `“${target.title}” has been approved by Admin.`
      );
      showToast(`Approved “${target.title}”!`, "success");
    }
  };

  const rejectTask = (id, note = "") => {
    const now = new Date().toISOString();
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              approvalStatus: "Rejected",
              status: task.status === "Completed" ? "Pending" : task.status,
              completedAt: null,
              adminNote: note.trim() || "Changes requested by Admin.",
              reviewedBy: authUser?.email || ADMIN_DEMO_EMAIL,
              reviewedAt: now,
              updatedAt: now,
            }
          : task
      )
    );
    if (target) {
      addNotification(
        "due",
        "Task Rejected by Admin",
        `“${target.title}” was rejected. ${note.trim() ? `Reason: ${note.trim()}` : "Please edit and re-submit."}`
      );
      showToast(`Rejected “${target.title}”.`, "warning");
    }
  };

  const resetTaskApproval = (id) => {
    const now = new Date().toISOString();
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              approvalStatus: "Pending",
              adminNote: "",
              reviewedBy: null,
              reviewedAt: null,
              updatedAt: now,
            }
          : task
      )
    );
    if (target) {
      showToast(`Moved “${target.title}” back to Pending Approval.`, "info");
    }
  };

  const toggleTaskComplete = (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const approval = target.approvalStatus || "Pending";
    if (authUser?.role !== "admin" && approval !== "Approved") {
      showToast(
        approval === "Rejected"
          ? "This task was rejected. Edit it to re-submit for Admin approval."
          : "Waiting for Admin approval before marking this task complete.",
        "warning"
      );
      return;
    }
    const isNowCompleted = target.status !== "Completed";
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: isNowCompleted ? "Completed" : "Pending",
              completedAt: isNowCompleted ? now : null,
              updatedAt: now,
            }
          : task
      )
    );
    if (isNowCompleted) {
      addNotification("completed", "Task completed", `You completed “${target.title}”.`);
      showToast("Task marked as completed!", "success");
    } else {
      showToast("Task restored to pending.", "info");
    }
  };

  const deleteTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (editingTask?.id === id) setEditingTask(null);
    if (target) {
      showToast(`Deleted “${target.title}”.`, "warning");
    }
  };

  const clearCompletedTasks = () => {
    setTasks((prev) => prev.filter((t) => t.status !== "Completed"));
    showToast("Cleared all completed tasks.", "warning");
  };

  // --- Categories CRUD ---
  const addCategory = (cat) => {
    const exists = categories.some((c) => c.name.toLowerCase() === cat.name.trim().toLowerCase());
    if (exists) {
      showToast("Category already exists.", "warning");
      return false;
    }
    setCategories((prev) => [
      ...prev,
      {
        id: makeId("cat"),
        name: cat.name.trim(),
        color: cat.color || "#2563eb",
        description: (cat.description || "").trim(),
      },
    ]);
    showToast("Category created!", "success");
    return true;
  };

  const updateCategory = (id, updates) => {
    const oldCat = categories.find((c) => c.id === id);
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, name: updates.name?.trim() || c.name } : c))
    );
    if (oldCat && updates.name && oldCat.name !== updates.name.trim()) {
      setTasks((prev) =>
        prev.map((t) => (t.category === oldCat.name ? { ...t, category: updates.name.trim() } : t))
      );
    }
    showToast("Category updated!", "success");
  };

  const deleteCategory = (id) => {
    const target = categories.find((c) => c.id === id);
    if (!target) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) =>
      prev.map((t) => (t.category === target.name ? { ...t, category: "Other" } : t))
    );
    showToast(`Removed “${target.name}” category.`, "warning");
  };

  // --- Notifications ---
  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.", "info");
  };

  const clearNotifications = () => {
    setNotifications([]);
    showToast("Notifications cleared.", "info");
  };

  // --- Profile & Settings ---
  const updateProfile = (updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    showToast("Profile saved!", "success");
  };

  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const resetDemoData = () => {
    setTasks(getInitialTasks());
    setCategories(DEFAULT_CATEGORIES);
    setNotifications(getInitialNotifications());
    showToast("Demo data restored!", "success");
  };

  // --- Auth (Supabase when configured, local fallback otherwise) ---
  const login = async ({ email, password }) => {
    setLoadingMessage("Signing in and opening Dashboard...");
    setIsAppLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: error.message };
        const userEmail = data.user?.email || email;
        setAuthUser({ isLoggedIn: true, role: "user", mode: "supabase", email: userEmail });
        setProfile((prev) => ({ ...prev, email: userEmail }));
        upsertUserRecord(data.user?.user_metadata?.full_name || profile.fullName, userEmail);
        setActivePage("dashboard");
        window.location.hash = "dashboard";
        showToast("Signed in with Supabase!", "success");
        return { ok: true };
      }
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      setAuthUser({ isLoggedIn: true, role: "user", mode: "local", email });
      setProfile((prev) => ({ ...prev, email: email || prev.email }));
      upsertUserRecord(profile.fullName, email);
      setActivePage("dashboard");
      window.location.hash = "dashboard";
      showToast("Welcome back! Dashboard opened.", "success");
      return { ok: true };
    } finally {
      setIsAppLoading(false);
    }
  };

  const loginAdmin = async ({ email, password }) => {
    setLoadingMessage("Opening Admin Panel...");
    setIsAppLoading(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 550));
      const normalized = email.trim().toLowerCase();
      const matched = admins.find(
        (a) => a.email.toLowerCase() === normalized && a.password === password
      );
      if (!matched) {
        return {
          ok: false,
          error: "Invalid admin email or password. Use admin@taskflow.app / admin123 or register a new admin.",
        };
      }
      setAuthUser({
        isLoggedIn: true,
        role: "admin",
        mode: "local",
        fullName: matched.fullName || "Admin",
        email: matched.email,
      });
      setAdminPage("overview");
      window.location.hash = "admin";
      showToast(`Welcome, ${matched.fullName || "Admin"}!`, "success");
      return { ok: true };
    } finally {
      setIsAppLoading(false);
    }
  };

  const registerAdmin = async ({ fullName, email, password }) => {
    setLoadingMessage("Creating Admin account...");
    setIsAppLoading(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 550));
      const normalized = email.trim().toLowerCase();
      const exists = admins.some((a) => a.email.toLowerCase() === normalized);
      if (exists) {
        return { ok: false, error: "An admin account with this email already exists." };
      }
      const newAdmin = {
        id: makeId("admin"),
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setAdmins((prev) => [newAdmin, ...prev]);
      setAuthUser({
        isLoggedIn: true,
        role: "admin",
        mode: "local",
        fullName: newAdmin.fullName,
        email: newAdmin.email,
      });
      setAdminPage("overview");
      window.location.hash = "admin";
      showToast("Admin account created! Welcome to Admin Panel.", "success");
      return { ok: true };
    } finally {
      setIsAppLoading(false);
    }
  };

  const register = async ({ fullName, email, password }) => {
    setLoadingMessage("Creating account and opening Dashboard...");
    setIsAppLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) return { ok: false, error: error.message };
        setProfile((prev) => ({ ...prev, fullName, email }));
        upsertUserRecord(fullName, email);
        if (data?.session) {
          setAuthUser({ isLoggedIn: true, role: "user", mode: "supabase", email });
          setActivePage("dashboard");
          window.location.hash = "dashboard";
          showToast("Account created! Welcome to Dashboard.", "success");
        } else {
          showToast("Account created! Please verify your email, then sign in.", "success");
        }
        return { ok: true, needsConfirmation: !data?.session };
      }
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      setProfile((prev) => ({
        ...prev,
        fullName: fullName || prev.fullName,
        email: email || prev.email,
        joinedAt: new Date().toISOString().split("T")[0],
      }));
      upsertUserRecord(fullName, email);
      setAuthUser({ isLoggedIn: true, role: "user", mode: "local", email });
      setActivePage("dashboard");
      window.location.hash = "dashboard";
      showToast("Account registered! Welcome to Dashboard.", "success");
      return { ok: true };
    } finally {
      setIsAppLoading(false);
    }
  };

  const resetPassword = async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) return { ok: false, error: error.message };
      showToast("Password reset email sent!", "success");
      return { ok: true };
    }
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    showToast(`Reset link simulated for ${email} (configure Supabase for email delivery).`, "info");
    return { ok: true };
  };

  const logout = async () => {
    const wasAdmin = authUser?.role === "admin";
    setLoadingMessage(wasAdmin ? "Signing out of Admin Panel..." : "Signing out...");
    setIsAppLoading(true);
    try {
      if (isSupabaseConfigured && supabase && !wasAdmin) {
        await supabase.auth.signOut();
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 400));
      }
      setTaskModal(null);
      setAdminActionModal(null);
      setAuthUser({
        isLoggedIn: false,
        role: "user",
        mode: isSupabaseConfigured ? "supabase" : "local",
      });
      if (wasAdmin) {
        setAuthPortal("admin");
        window.location.hash = "admin-login";
      } else {
        setAuthPortal("user");
        setActivePage("login");
        window.location.hash = "login";
      }
      showToast("Signed out.", "info");
    } finally {
      setIsAppLoading(false);
    }
  };

  // --- Computed Metrics ---
  const todayStr = formatDateOffset(0);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const pendingApproval = tasks.filter((t) => (t.approvalStatus || "Pending") === "Pending").length;
    const approvedCount = tasks.filter((t) => t.approvalStatus === "Approved").length;
    const rejectedCount = tasks.filter((t) => t.approvalStatus === "Rejected").length;
    const today = tasks.filter((t) => t.dueDate === todayStr).length;
    const overdue = tasks.filter(
      (t) => t.status !== "Completed" && t.dueDate && t.dueDate < todayStr
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const unreadNotifications = notifications.filter((n) => !n.read).length;
    return {
      total,
      completed,
      inProgress,
      pending,
      pendingApproval,
      approvedCount,
      rejectedCount,
      totalUsers: users.length,
      today,
      overdue,
      completionRate,
      unreadNotifications,
    };
  }, [tasks, notifications, users, todayStr]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = tasks.filter((task) => {
      const approval = task.approvalStatus || "Pending";
      if (statusFilter === "Awaiting Approval" && approval !== "Pending") return false;
      else if (statusFilter === "Approved" && approval !== "Approved") return false;
      else if (statusFilter === "Rejected" && approval !== "Rejected") return false;
      else if (
        ["Pending", "In Progress", "Completed"].includes(statusFilter) &&
        task.status !== statusFilter
      ) {
        return false;
      }
      if (priorityFilter !== "All" && task.priority !== priorityFilter) return false;
      if (categoryFilter !== "All" && task.category !== categoryFilter) return false;
      if (query) {
        const match =
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query);
        if (!match) return false;
      }
      return true;
    });

    const priorityRank = { High: 3, Medium: 2, Low: 1 };
    return [...list].sort((a, b) => {
      if (sortBy === "dueDate") return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
      if (sortBy === "priority") return (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, categoryFilter, sortBy]);

  const value = {
    tasks,
    filteredTasks,
    categories,
    notifications,
    profile,
    settings,
    authUser,
    isSupabaseConfigured,
    activePage,
    navigate,
    stats,
    todayStr,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    editingTask,
    setEditingTask,
    taskModal,
    openAddTaskModal,
    openEditTaskModal,
    openDeleteTaskModal,
    openClearCompletedModal,
    closeTaskModal,
    users,
    admins,
    authPortal,
    openUserAuth,
    openAdminAuth,
    adminPage,
    navigateAdmin,
    isAdminPageLoading,
    adminActionModal,
    openAdminActionModal,
    closeAdminActionModal,
    approveTask,
    rejectTask,
    resetTaskApproval,
    loginAdmin,
    registerAdmin,
    isAppLoading,
    loadingMessage,
    isPageLoading,
    toast,
    addTask,
    updateTask,
    toggleTaskComplete,
    deleteTask,
    clearCompletedTasks,
    addCategory,
    updateCategory,
    deleteCategory,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    updateProfile,
    updateSettings,
    resetDemoData,
    login,
    register,
    resetPassword,
    logout,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within a TaskProvider");
  return ctx;
}
