import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheckDouble,
  faEnvelope,
  faEye,
  faEyeSlash,
  faLock,
  faMoon,
  faShieldHalved,
  faSun,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";
import { ButtonSpinner } from "../components/LoadingSpinner";

function Login() {
  const {
    login,
    register,
    resetPassword,
    openAdminAuth,
    isSupabaseConfigured,
    settings,
    updateSettings,
  } = useTasks();

  const [mode, setMode] = useState(() =>
    window.location.hash.replace("#", "").toLowerCase() === "register" ? "register" : "login"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setMessage("");
    if (next === "register") window.location.hash = "register";
    else if (next === "login") window.location.hash = "login";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (mode !== "forgot" && !password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await login({ email: email.trim(), password });
        if (!res.ok) setError(res.error || "Unable to sign in.");
      } else if (mode === "register") {
        if (!fullName.trim()) {
          setError("Please enter your full name.");
        } else {
          const res = await register({ fullName: fullName.trim(), email: email.trim(), password });
          if (!res.ok) {
            setError(res.error || "Unable to register.");
          } else if (res.needsConfirmation) {
            setMessage("Account created! Verify your email address, then log in.");
            switchMode("login");
          }
        }
      } else {
        const res = await resetPassword(email.trim());
        if (!res.ok) setError(res.error || "Unable to send reset email.");
        else setMessage("Password reset instructions sent.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl shadow-blue-900/5 space-y-6">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={() =>
            updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
          }
          aria-label="Toggle theme"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-amber-300 hover:bg-blue-50 hover:text-blue-600 transition flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={settings.theme === "dark" ? faSun : faMoon} />
        </button>

        {/* User Brand */}
        <div className="text-center pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-3">
            <FontAwesomeIcon icon={faUser} /> User Portal
          </div>
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25">
            <FontAwesomeIcon icon={faCheckDouble} className="text-xl" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {mode === "login"
              ? "User Login"
              : mode === "register"
                ? "User Registration"
                : "Reset Password"}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isSupabaseConfigured
              ? "Sign in with Supabase Authentication to open your Dashboard"
              : "Sign in or register to open your personal TaskFlow Dashboard"}
          </p>
        </div>

        {/* User Login / Register Switch */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {[
            { id: "login", label: "Login" },
            { id: "register", label: "Register" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                mode === tab.id
                  ? "bg-white dark:bg-slate-900 text-blue-600 shadow-xs"
                  : "text-slate-600 dark:text-slate-300"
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
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faUser}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
                />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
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
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition"
              />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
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
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="text-sm" />
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          {message && <p className="text-xs font-medium text-emerald-600">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading && <ButtonSpinner />}
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login & Open Dashboard"
                : mode === "register"
                  ? "Register & Open Dashboard"
                  : "Send Reset Link"}
          </button>
        </form>

        {/* Helpers + Link to separate Admin Auth page */}
        <div className="space-y-3 text-center text-xs text-slate-500">
          {mode === "forgot" ? (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("forgot")}
              className="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              Forgot your password?
            </button>
          )}

          {!isSupabaseConfigured && (
            <p className="text-[11px] text-slate-400 bg-slate-50 dark:bg-slate-800/70 rounded-lg py-2 px-3">
              Local Storage mode active — enter any email &amp; password to log in or register.
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => openAdminAuth("login")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <FontAwesomeIcon icon={faShieldHalved} />
              Admin? Go to Admin Login / Register
              <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
