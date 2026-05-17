"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { HiExclamationTriangle, HiArrowPath, HiHome } from "react-icons/hi2";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error for tracking
    console.error("Caught inside SonicWave boundary:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 text-center select-none">
      {/* Animated Warn Badge */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0, rotate: -15 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }}
        className="w-20 h-20 bg-rose-500/10 dark:bg-rose-500/15 text-rose-500 rounded-3xl flex items-center justify-center mb-6 shadow-md border border-rose-500/20"
      >
        <HiExclamationTriangle className="text-4xl animate-pulse" />
      </motion.div>

      {/* Info Header */}
      <motion.h2
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight"
      >
        Something went wrong!
      </motion.h2>
      
      <motion.p
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.18 }}
        className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-2.5 max-w-md mx-auto leading-relaxed"
      >
        An unexpected error occurred while loading this page. 
        Please attempt a manual reload or navigate back to the dashboard.
      </motion.p>

      {/* Diagnostic message box */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-6 p-4 bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl max-w-lg mx-auto text-left font-mono text-[11px] text-rose-500 dark:text-rose-455 overflow-x-auto hide-scrollbar whitespace-pre-wrap select-text shadow-inner"
      >
        <span className="font-bold text-slate-400 dark:text-slate-600 block uppercase text-[9px] mb-1">Diagnostic Log</span>
        {error.message || error.toString() || "Unknown rendering exception"}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.32 }}
        className="flex flex-col sm:flex-row items-center gap-3 mt-8 w-full sm:w-auto"
      >
        <button
          onClick={() => reset()}
          className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white font-semibold rounded-full shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          <HiArrowPath className="text-base" /> Try Again
        </button>
        
        <Link href="/" className="w-full sm:w-auto">
          <div className="w-full px-6 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-full transition-all flex items-center justify-center gap-2 text-sm cursor-pointer border border-slate-200/60 dark:border-slate-700/60">
            <HiHome className="text-base" /> Go Home
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
