"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, CalendarCheck, Home, CheckCheck, CircleDollarSign } from "lucide-react";
import { useSession } from "@/lib/auth-client";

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

const formatRelativeTime = (dateString: string): string => {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function NotificationBell() {
  const { data: session } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const userEmail = session?.user?.email || "";
  const userRole = session?.user?.role || "Tenant";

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
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CircleDollarSign className="w-4 h-4" />
        </div>
      );
    }
    if (type.startsWith("BOOKING")) {
      return (
        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <CalendarCheck className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-xl bg-[#009282]/10 text-[#009282] flex items-center justify-center shrink-0">
        <Home className="w-4 h-4" />
      </div>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[14px] font-bold transition-all duration-200 ${
          open
            ? "bg-[#009282]/10 text-[#009282]"
            : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#1C1C1E] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-white/5"
        }`}
      >
        <Bell className="w-[18px] h-[18px]" />
        <span className="hidden xl:inline text-[13px]">Notifications</span>
        {unreadCount > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center leading-none shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] w-80 sm:w-96 bg-white dark:bg-[#121E1C] border border-[#E5E7EB] dark:border-[#1C2E2C] shadow-[0_12px_40px_rgba(0,0,0,0.14)] rounded-2xl overflow-hidden z-50">
          <div className="px-4 py-3.5 border-b border-[#F3F4F6] dark:border-[#1C2E2C] flex items-center justify-between bg-[#F9FAFB] dark:bg-[#0F1F1D]">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#1C1C1E] dark:text-white">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#009282]/10 text-[#009282]">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-[#009282] hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-[#F3F4F6] dark:divide-[#1C2E2C]">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#374151] dark:text-gray-300">
                  No notifications yet
                </p>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  Booking and new property alerts will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-[#F9FAFB] dark:hover:bg-white/5 transition-colors ${
                    !item.isRead ? "bg-[#009282]/[0.04]" : ""
                  }`}
                >
                  {renderIcon(item.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] font-medium text-[#9CA3AF] shrink-0">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#6B7280] dark:text-gray-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#009282] mt-2 shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
