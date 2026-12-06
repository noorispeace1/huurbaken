"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, LayoutDashboard, RotateCcw } from "lucide-react";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset?: () => void;
  unstable_retry?: () => void;
}

export default function DashboardError({
  error,
  reset,
  unstable_retry,
}: DashboardErrorProps) {
  useEffect(() => {
    console.error("[Huurbaken Dashboard Error]", error);
  }, [error]);

  const handleRetry = () => {
    if (unstable_retry) {
      unstable_retry();
    } else if (reset) {
      reset();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-[65vh] w-full flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white dark:bg-[#101C1A] border border-red-100 dark:border-red-900/40 rounded-3xl p-8 shadow-xl text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-5">
          <AlertCircle className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-black text-[#1C1C1E] dark:text-white tracking-tight mb-2">
          Dashboard Error
        </h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed mb-5">
          {error?.message || "We could not load this dashboard section right now."}
        </p>

        {error?.digest && (
          <p className="text-[11px] font-mono text-gray-400 bg-gray-50 dark:bg-white/5 px-3 py-1.5 rounded-lg mb-5">
            Reference: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#009282] hover:bg-[#007a6c] text-white text-sm font-bold transition-colors shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Retry Section
          </button>
          <Link
            href="/dashboard"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-200 dark:border-white/15 text-[#1C1C1E] dark:text-white text-sm font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
