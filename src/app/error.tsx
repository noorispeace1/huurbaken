"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset?: () => void;
  unstable_retry?: () => void;
}

export default function AppError({
  error,
  reset,
  unstable_retry,
}: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("[Huurbaken App Error]", error);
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
    <div className="min-h-[75vh] w-full flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white dark:bg-[#101C1A] border border-gray-200 dark:border-white/10 rounded-3xl p-8 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <p className="text-xs font-extrabold uppercase tracking-widest text-[#009282] mb-2">
          Huurbaken
        </p>
        <h1 className="text-2xl font-black text-[#1C1C1E] dark:text-white tracking-tight mb-2">
          Something went wrong
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed mb-6">
          {error?.message || "An unexpected error occurred while loading this page."}
        </p>

        {error?.digest && (
          <p className="text-[11px] font-mono text-gray-400 bg-gray-50 dark:bg-white/5 px-3 py-1.5 rounded-lg mb-6">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#009282] hover:bg-[#007a6c] text-white text-sm font-bold transition-colors shadow-md cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-200 dark:border-white/15 text-[#1C1C1E] dark:text-white text-sm font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
