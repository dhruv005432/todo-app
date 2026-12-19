import { motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckDouble, faSpinner } from "@fortawesome/free-solid-svg-icons";

export function ButtonSpinner({ className = "" }) {
  return (
    <FontAwesomeIcon
      icon={faSpinner}
      className={`animate-spin ${className}`}
      aria-hidden="true"
    />
  );
}

function LoadingSpinner({ message = "Loading...", fullScreen = false, compact = false }) {
  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center py-16 gap-3"
      >
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-blue-100 dark:border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    );
  }

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className={`${
        fullScreen ? "fixed inset-0 z-[70]" : "min-h-[60vh] w-full"
      } bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4 px-4`}
    >
      {/* Branded Dual Ring Spinner */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100 dark:border-slate-800" />
        <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
        <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25">
          <FontAwesomeIcon icon={faCheckDouble} className="text-lg" />
        </div>
      </div>

      <div className="text-center space-y-1">
        <div className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
          Task<span className="text-blue-600">Flow</span>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    </motion.div>
  );
}

export default LoadingSpinner;
