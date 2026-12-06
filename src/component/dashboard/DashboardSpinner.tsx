"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface DashboardSpinnerProps {
  label?: string;
  sublabel?: string;
  variant?: "full" | "section" | "inline";
}

export default function DashboardSpinner({
  label = "Loading...",
  sublabel,
  variant = "section",
}: DashboardSpinnerProps) {
  if (variant === "inline") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <div className="relative flex items-center justify-center w-11 h-11">
          <span className="absolute inset-0 rounded-full border-2 border-[#009282]/20" />
          <Loader2 className="w-6 h-6 text-[#009282] animate-spin" />
        </div>
        <span className="text-sm font-semibold text-[#6B7280] dark:text-gray-400">
          {label}
        </span>
      </div>
    );
  }

  const containerClass =
    variant === "full"
      ? "min-h-screen w-full flex flex-col items-center justify-center px-4"
      : "min-h-[60vh] w-full flex flex-col items-center justify-center px-4 py-12";

  return (
    <div className={containerClass} role="status" aria-live="polite">
      <div className="relative flex items-center justify-center mb-5">
        <span className="absolute w-20 h-20 rounded-full bg-[#009282]/15 animate-ping" />
        <span className="absolute w-16 h-16 rounded-full border-2 border-dashed border-[#009282]/30 animate-spin" />
        <div className="relative z-10 w-14 h-14 rounded-2xl bg-white dark:bg-[#101C1A] border border-[#E5E7EB] dark:border-white/10 shadow-lg flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-[#009282] animate-spin" />
        </div>
      </div>

      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tracking-tight">
        {label}
      </p>
      {sublabel && (
        <p className="text-[13px] text-[#6B7280] dark:text-gray-400 mt-1">
          {sublabel}
        </p>
      )}
    </div>
  );
}
