"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  Home,
  CheckCheck,
  CircleDollarSign,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useLanguage } from "@/context/LanguageContext";

interface NotificationItem {
  _id: string;
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

const formatRelativeTime = (dateString: string, lang: "nl" | "en"): string => {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return lang === "nl" ? "Zojuist" : "Just now";
  if (mins < 60) return lang === "nl" ? `${mins}m geleden` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return lang === "nl" ? `${hours}u geleden` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return lang === "nl" ? `${days}d geleden` : `${days}d ago`;
};

export default function NotificationBell() {
  const { data: session } = useSession();
  const { lang } = useLanguage();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const userEmail = session?.user?.email || "";
  const userRole = session?.user?.role || "Tenant";

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!userEmail) return;
    try {
      const params = new URLSearchParams({ role: userRole, email: userEmail });
      const res = await fetch(`${BASE_URL}/notifications?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
        setUnreadCount(Number(data.unreadCount || 0));
      }
    } catch {
      // Silently ignore when backend is offline
    }
  }, [userEmail, userRole]);

  useEffect(() => {
    if (!userEmail) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    const onFocus = () => fetchNotifications();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [userEmail, fetchNotifications]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedTrigger = containerRef.current?.contains(target);
      const clickedPopup = popupRef.current?.contains(target);
      if (!clickedTrigger && !clickedPopup) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  if (!session?.user) return null;

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) fetchNotifications();
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      fetch(`${BASE_URL}/notifications/${item._id}/read`, { method: "PATCH" }).catch(() => {});
    }
    setOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await fetch(`${BASE_URL}/notifications/read-all`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: userRole, email: userEmail }),
      });
    } catch {
      // ignore network error
    }
  };

  const renderIcon = (type: string) => {
    if (type === "BOOKING_PAID") {
      return (
        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-[#009282] flex items-center justify-center shrink-0 border border-[#009282]/15">
          <CircleDollarSign className="w-4 h-4" />
        </div>
      );
    }
    if (type.startsWith("BOOKING")) {
      return (
        <div className="w-10 h-10 rounded-xl bg-[#0B1A18]/5 dark:bg-white/10 text-[#009282] flex items-center justify-center shrink-0 border border-[#009282]/15">
          <CalendarCheck className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-[#009282]/10 text-[#009282] flex items-center justify-center shrink-0 border border-[#009282]/15">
        <Home className="w-4 h-4" />
      </div>
    );
  };

  const popupContent = (
    <>
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB]/80 dark:border-[#1E3532] flex items-center justify-between bg-gradient-to-r from-[#F0FBF9] to-white dark:from-[#0F1F1D] dark:to-[#122422] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#009282] text-white flex items-center justify-center shadow-sm shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-extrabold text-[15px] text-[#0B1A18] dark:text-white truncate">
              {lang === "nl" ? "Meldingen" : "Notifications"}
            </span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-[#009282]/15 text-[#009282] shrink-0">
                {unreadCount} {lang === "nl" ? "nieuw" : "new"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-[#009282] bg-[#009282]/10 hover:bg-[#009282]/20 transition-colors flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>{lang === "nl" ? "Alles gelezen" : "Mark all"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close notifications"
            className="sm:hidden w-8 h-8 rounded-xl bg-[#F3F4F6] dark:bg-white/10 text-[#374151] dark:text-gray-200 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 max-h-[60dvh] sm:max-h-96 overflow-y-auto divide-y divide-[#F3F4F6] dark:divide-[#1C2E2C]">
        {notifications.length === 0 ? (
          <div className="py-12 px-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#009282]/10 text-[#009282] flex items-center justify-center mx-auto mb-3">
              <Bell className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#0B1A18] dark:text-white">
              {lang === "nl" ? "Nog geen meldingen" : "No notifications yet"}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1 max-w-[240px] mx-auto leading-relaxed">
              {lang === "nl"
                ? "Afspraak-, woning- en goedkeuringsmeldingen verschijnen hier direct."
                : "Booking, property, and approval alerts will appear right here."}
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => handleItemClick(item)}
              className={`w-full text-left px-4 sm:px-5 py-3.5 flex items-start gap-3 hover:bg-[#F8FAFC] dark:hover:bg-white/5 active:bg-[#F0FBF9] transition-colors ${
                !item.isRead ? "bg-[#009282]/[0.05]" : ""
              }`}
            >
              {renderIcon(item.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-bold text-[#0B1A18] dark:text-white leading-snug line-clamp-1">
                    {item.title}
                  </p>
                  <span className="text-[10px] font-semibold text-[#6B7280] dark:text-gray-400 shrink-0 mt-0.5">
                    {formatRelativeTime(item.createdAt, lang)}
                  </span>
                </div>
                <p className="text-[12px] text-[#4B5563] dark:text-gray-300 mt-1 line-clamp-3 leading-relaxed">
                  {item.message}
                </p>
                {item.link && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#009282] mt-1.5">
                    {lang === "nl" ? "Bekijk details" : "View details"}
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                )}
              </div>
              {!item.isRead && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#009282] mt-1.5 shrink-0 ring-4 ring-[#009282]/15" />
              )}
            </button>
          ))
        )}
      </div>
    </>
  );

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={lang === "nl" ? "Meldingen" : "Notifications"}
        aria-expanded={open}
        className={`relative flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:h-10 sm:px-3 rounded-lg sm:rounded-xl text-[14px] font-bold transition-all duration-200 cursor-pointer shrink-0 ${
          open
            ? "bg-[#009282] text-white shadow-[0_4px_14px_rgba(0,146,130,0.35)]"
            : "bg-[#F1F5F4] dark:bg-white/10 sm:bg-transparent text-[#0B1A18] dark:text-gray-200 hover:bg-[#009282]/10 hover:text-[#009282]"
        }`}
      >
        <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
        <span className="hidden xl:inline text-[13px]">
          {lang === "nl" ? "Meldingen" : "Notifications"}
        </span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 sm:static min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center leading-none ring-2 ring-white dark:ring-[#0F1F1D] sm:ring-0 shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Mobile Full-Width Clean Popover via Portal (no clipping, crisp center-top view) */}
      {open &&
        mounted &&
        isMobile &&
        createPortal(
          <div className="sm:hidden">
            <div
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[9998] bg-[#0B1A18]/50 backdrop-blur-[3px] animate-in fade-in duration-150"
              aria-hidden="true"
            />
            <div
              ref={popupRef}
              role="dialog"
              aria-label={lang === "nl" ? "Meldingen" : "Notifications"}
              className="fixed inset-x-3 top-[76px] z-[9999] flex flex-col bg-white dark:bg-[#12201E] border border-[#E5E7EB] dark:border-[#1E3532] shadow-[0_24px_64px_rgba(11,26,24,0.32)] rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200"
            >
              {popupContent}
            </div>
          </div>,
          document.body
        )}

      {/* Desktop / Tablet Anchored Popover */}
      {open && !isMobile && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label={lang === "nl" ? "Meldingen" : "Notifications"}
          className="absolute right-0 top-[calc(100%+10px)] w-[390px] max-w-[calc(100vw-2rem)] flex flex-col bg-white dark:bg-[#12201E] border border-[#E5E7EB] dark:border-[#1E3532] shadow-[0_18px_48px_rgba(11,26,24,0.18)] rounded-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {popupContent}
        </div>
      )}
    </div>
  );
}
