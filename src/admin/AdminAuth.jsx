import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faEnvelope,
  faEye,
  faEyeSlash,
  faLock,
  faMoon,
  faShieldHalved,
  faSun,
  faUserShield,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";

function AdminAuth() {
  const { loginAdmin, registerAdmin, openUserAuth, settings, updateSettings } = useTasks();

  const [mode, setMode] = useState(() =>
    window.location.hash.replace("#", "").toLowerCase() === "admin-register" ? "register" : "login"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setPassword("");
    setConfirmPassword("");
    window.location.hash = next === "register" ? "admin-register" : "admin-login";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your admin email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await loginAdmin({ email: email.trim(), password });
        if (!res.ok) setError(res.error || "Invalid admin credentials.");
      } else {
        if (!fullName.trim()) {
          setError("Please enter your full name.");
        } else if (password.length < 4) {
          setError("Password must be at least 4 characters.");
        } else if (password !== confirmPassword) {
          setError("Passwords do not match.");
        } else {
          const res = await registerAdmin({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
          });
          if (!res.ok) setError(res.error || "Unable to register admin account.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40 space-y-6 text-slate-100">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={() =>
            updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
          }
          aria-label="Toggle theme"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-amber-300 transition flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={settings.theme === "dark" ? faSun : faMoon} />
        </button>

        {/* Admin Brand */}
        <div className="text-center pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-3">
            <FontAwesomeIcon icon={faShieldHalved} /> Admin Control Portal
          </div>
          <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <FontAwesomeIcon icon={faUserShield} className="text-xl" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white tracking-tight">
            {mode === "login" ? "Admin Login" : "Admin Registration"}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {mode === "login"
              ? "Sign in to review, approve, or reject user tasks"
              : "Create a separate administrator account for TaskFlow"}
          </p>
        </div>

        {/* Login / Register Switch (Admin Only) */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-800/80 p-1 rounded-xl">
          {[
            { id: "login", label: "Admin Login" },
            { id: "register", label: "Admin Register" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                mode === tab.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Full Name
              </label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faUserShield}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
                />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter admin name"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@taskflow.app"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Create a password" : "Enter admin password"}
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="text-sm" />
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faLock}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading && <ButtonSpinner />}
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login to Admin Panel"
                : "Register Admin & Open Panel"}
          </button>
        </form>

        {/* Footer Hints */}
        <div className="space-y-3 text-center">
          <p className="text-[11px] text-indigo-300 bg-indigo-950/60 border border-indigo-800/70 rounded-lg py-2 px-3">
            Default Admin: <strong>admin@taskflow.app</strong> / <strong>admin123</strong>
          </p>

          <button
            type="button"
            onClick={() => openUserAuth("login")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-[10px]" />
            Go to User Login / Register
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminAuth;
