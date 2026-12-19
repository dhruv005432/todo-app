import { useTasks } from "../context/TaskContext";

function Footer() {
  const { isSupabaseConfigured } = useTasks();

  return (
    <footer className="mt-8 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
      <span>© 2026 TaskFlow. All rights reserved.</span>
      <span className="inline-flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${
            isSupabaseConfigured ? "bg-emerald-500" : "bg-blue-500"
          }`}
        />
        {isSupabaseConfigured
          ? "Connected to Supabase PostgreSQL"
          : "Running in Local Storage mode (Supabase ready)"}
      </span>
    </footer>
  );
}

export default Footer;
