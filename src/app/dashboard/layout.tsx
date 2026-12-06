"use client";

import React, { useState, useEffect, useRef } from "react";
import DashboardSidebar from "@/component/dashboard/DashboardSidebar";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopOpen, setIsDesktopOpen] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);

  const touchStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const { data: session, isPending } = useSession();
  const router = useRouter();

  // Redirect to sign in if not authenticated
  useEffect(() => {
    if (!isPending && !session) {
      router.push("/auth/signin");
    }
  }, [session, isPending, router]);

  // Global touch swipe gesture ("slider moto tan dile ashbe / close hobe")
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    // Allow right swipe from anywhere near the left edge (<= 100px) when closed, or left swipe anywhere when open
    const canSwipe = isMobileOpen || touch.clientX <= 100;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, active: canSwipe };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current?.active) return;
    const touch = e.touches[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = Math.abs(touch.clientY - touchStartRef.current.y);

    // Cancel horizontal drag if scrolling vertically
    if (deltaY > Math.abs(deltaX) && Math.abs(deltaX) < 15) {
      touchStartRef.current.active = false;
      setDragOffset(0);
      return;
    }

    if (!isMobileOpen && deltaX > 0) {
      setDragOffset(Math.min(deltaX, 288));
    } else if (isMobileOpen && deltaX < 0) {
      setDragOffset(Math.max(deltaX, -288));
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current?.active) {
      setDragOffset(0);
      return;
    }
    if (!isMobileOpen && dragOffset > 55) {
      setIsMobileOpen(true);
    } else if (isMobileOpen && dragOffset < -55) {
      setIsMobileOpen(false);
    }
    touchStartRef.current = null;
    setDragOffset(0);
  };

  const handleHamburgerClick = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setIsDesktopOpen((prev) => !prev);
    } else {
      setIsMobileOpen((prev) => !prev);
    }
  };

  if (isPending || !session) {
    return (
      <DashboardSpinner
        variant="full"
        label="Loading dashboard..."
        sublabel="Verifying your Huurbaken session"
      />
    );
  }

  const sidebarVisible = isDesktopOpen;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="flex flex-1 min-h-[calc(100dvh-69px)] w-full bg-[#F8FAFC] dark:bg-[#0B1615] relative"
    >
      {/* Sidebar (Desktop collapsible full-height + Mobile swipeable drawer) */}
      <DashboardSidebar
        isMobileOpen={isMobileOpen}
        isDesktopOpen={isDesktopOpen}
        dragOffset={dragOffset}
        onMobileClose={() => setIsMobileOpen(false)}
        onToggleDesktop={() => setIsDesktopOpen((prev) => !prev)}
      />

      {/* Mobile Left-Edge Quick Slider Pill */}
      {!isMobileOpen && (
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open sidebar drawer"
          className="lg:hidden fixed left-0 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-6 h-14 bg-[#009282]/90 text-white rounded-r-xl shadow-lg backdrop-blur-sm hover:w-7 transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[calc(100dvh-69px)]">
        {/* ── Compact Dashboard Bar with Universal Hamburger Menu ── */}
        <header className="sticky top-[68px] z-20 bg-white/95 dark:bg-[#0F1F1D]/95 backdrop-blur-md border-b border-[#E5E7EB]/80 dark:border-white/10 h-16 flex items-center px-4 sm:px-8 gap-3 sm:gap-4 shrink-0">
          {/* Universal Hamburger Button (Mobile slide drawer + Desktop show/hide toggle) */}
          <button
            type="button"
            onClick={handleHamburgerClick}
            aria-label="Toggle dashboard sidebar"
            title={sidebarVisible ? "Toggle or hide sidebar" : "Show sidebar"}
            className="flex flex-col justify-center items-center w-10 h-10 gap-1.5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-[#F3F4F6] dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <span className="block w-5 h-0.5 bg-[#374151] dark:bg-gray-200 rounded-full transition-all" />
            <span className="block w-5 h-0.5 bg-[#374151] dark:bg-gray-200 rounded-full transition-all" />
            <span className="block w-3.5 h-0.5 bg-[#009282] rounded-full self-start ml-2.5 transition-all" />
          </button>

          {/* Greeting + Date */}
          <div className="flex-1 min-w-0 flex items-center gap-3 sm:gap-4">
            <h1 className="text-[15px] sm:text-[16px] font-bold text-[#1C1C1E] dark:text-white truncate">
              {session?.user?.name
                ? `Welcome back, ${session.user.name.split(" ")[0]} 👋`
                : "Dashboard"}
            </h1>
            <span className="hidden md:block text-[#D1D5DB] dark:text-white/20">|</span>
            <p className="text-[13px] font-medium text-[#6B7280] dark:text-gray-400 hidden md:block truncate">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </header>

        {/* ── Scrollable Main Content ── */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;