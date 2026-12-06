"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { toast } from "react-toastify";
import NotificationBell from "./NotificationBell";
import { useLanguage } from "@/context/LanguageContext";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const { data: session, isPending } = useSession();
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Scroll shadow effect
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Dark mode: read saved preference on mount
  useEffect(() => {
    const saved = localStorage.getItem("huurbaken-theme") || localStorage.getItem("rentdesh-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldBeDark = saved ? saved === "dark" : prefersDark;
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle("dark", shouldBeDark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("huurbaken-theme", next ? "dark" : "light");
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const rawRole = session?.user?.role || "";
  const userRole = rawRole ? (rawRole.charAt(0).toUpperCase() + rawRole.slice(1).toLowerCase()) : "";

  // Role-based dashboard path
  const dashboardHref =
    userRole === "Owner"
      ? "/dashboard/owner"
      : userRole === "Admin"
      ? "/dashboard/admin"
      : session
      ? "/dashboard/tenant"
      : "/dashboard";

  const propertiesHref = userRole === "Owner" ? "/dashboard/owner/properties" : "/dashboard/tenant/my-bookings";
  const propertiesLabel = userRole === "Owner" ? t.nav.myProperties : t.nav.myBookings;

  const menuItems = [
    { name: t.nav.home, href: "/", icon: "🏠" },
    { name: t.nav.properties, href: "/properties", icon: "🏢" },
    { name: t.nav.services, href: "/services", icon: "⚡" },
    { name: t.nav.blog, href: "/blog", icon: "📖" },
    { name: t.nav.dashboard, href: dashboardHref, icon: "📊" },
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleSignOut = async () => {
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Logged out successfully!");
          window.location.href = "/";
        },
      },
    });
  };

  return (
    <>
      <nav
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 dark:bg-[#0F1F1D]/95 backdrop-blur-xl shadow-[0_2px_20px_rgba(0,0,0,0.08)] border-b border-[#F3F4F6] dark:border-[#1C2E2C]"
            : "bg-white/90 dark:bg-[#0F1F1D]/90 backdrop-blur-md border-b border-[#F9FAFB] dark:border-[#1C2E2C]"
        }`}
      >
        <div className={pathname?.startsWith("/dashboard") ? "max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8" : "max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8"}>
          <div className="flex items-center justify-between h-[68px] gap-3">

            {/* ── Brand ── */}
            <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
              {/* Mobile hamburger */}
              <button
                className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-1.5 rounded-xl hover:bg-[#F9FAFB] dark:hover:bg-white/10 transition-colors shrink-0"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle menu"
              >
                <span className={`block w-5 h-0.5 bg-[#374151] dark:bg-gray-200 rounded-full transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-2" : ""}`} />
                <span className={`block w-5 h-0.5 bg-[#374151] dark:bg-gray-200 rounded-full transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""}`} />
                <span className={`block w-5 h-0.5 bg-[#374151] dark:bg-gray-200 rounded-full transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
              </button>

              <Link href="/" className="flex items-center gap-2 group shrink-0">
                <img
                  src="/huurbaken-icon.svg"
                  alt="Huurbaken"
                  className="w-8 h-8 sm:w-9 sm:h-9 object-contain group-hover:scale-105 transition-transform duration-200 shrink-0"
                />
                <span className="font-extrabold text-[1.15rem] sm:text-[1.35rem] text-[#1C1C1E] dark:text-white tracking-tight leading-none whitespace-nowrap">
                  Huur<span className="text-[#009282]">baken</span>
                </span>
              </Link>
            </div>

            {/* ── Desktop Nav Links ── */}
            <div className="hidden lg:flex items-center gap-2">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative px-2 py-2 mx-2 text-[14px] font-bold transition-all duration-300 group ${
                    isActive(item.href)
                      ? "text-[#009282] dark:text-[#4ECCA3]"
                      : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#1C1C1E] dark:hover:text-white"
                  }`}
                >
                  {item.name}
                  {/* Sliding Underline Effect */}
                  <span className={`absolute bottom-0 left-0 h-[2.5px] rounded-full bg-[#009282] dark:bg-[#4ECCA3] transition-all duration-300 ease-out ${
                    isActive(item.href) ? "w-full" : "w-0 group-hover:w-full"
                  }`} />
                </Link>
              ))}
              <NotificationBell />
            </div>

            {/* ── User Actions ── */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="lg:hidden">
                <NotificationBell />
              </div>

              {/* ── Bilingual Language Switch (NL / EN) (visible sm+; inside mobile drawer on <sm) ── */}
              <div
                className="hidden sm:flex items-center bg-[#F3F4F6] dark:bg-white/10 p-1 rounded-xl border border-[#E5E7EB] dark:border-white/10"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => setLang("nl")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wider transition-all ${
                    lang === "nl"
                      ? "bg-[#009282] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-gray-300 hover:text-[#1C1C1E] dark:hover:text-white"
                  }`}
                >
                  NL
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wider transition-all ${
                    lang === "en"
                      ? "bg-[#009282] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-gray-300 hover:text-[#1C1C1E] dark:hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>

              {/* ── Dark / Light Toggle (visible sm+; inside mobile drawer on <sm) ── */}
              <button
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="hidden sm:flex relative w-10 h-10 rounded-xl items-center justify-center transition-all duration-200 hover:scale-105 focus:outline-none"
                style={{
                  background: isDark ? "#0B1A18" : "#F1F5F4",
                  boxShadow: isDark
                    ? "0 0 0 1.5px rgba(0,146,130,0.45), 0 4px 12px rgba(0,0,0,0.25)"
                    : "0 0 0 1.5px rgba(11,26,24,0.12), 0 4px 12px rgba(11,26,24,0.08)",
                }}
              >
                <span
                  className="transition-all duration-300"
                  style={{
                    display: "inline-block",
                    transform: isDark ? "rotate(0deg) scale(1)" : "rotate(20deg) scale(1)",
                  }}
                >
                  {isDark ? (
                    /* Moon icon */
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#009282" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  ) : (
                    /* Sun icon */
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B1A18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="5" />
                      <line x1="12" y1="1" x2="12" y2="3" />
                      <line x1="12" y1="21" x2="12" y2="23" />
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                      <line x1="1" y1="12" x2="3" y2="12" />
                      <line x1="21" y1="12" x2="23" y2="12" />
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                    </svg>
                  )}
                </span>
              </button>

              {isPending ? (
                <div className="hidden sm:block w-9 h-9 rounded-full bg-[#F3F4F6] animate-pulse" />
              ) : session ? (
                /* ── Logged In (visible sm+; mobile profile card is inside hamburger drawer) ── */
                <div className="hidden sm:flex relative items-center gap-3" ref={dropdownRef}>

                  {/* Avatar Button */}
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-3 rounded-2xl border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F9FAFB] transition-all group"
                  >
                    <img
                      src={session.user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user?.name || "U")}&background=009282&color=fff`}
                      alt="Avatar"
                      className="w-8 h-8 rounded-xl border border-[#E5E7EB] object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="hidden sm:block text-[13px] font-semibold text-[#374151] max-w-[90px] truncate">
                      {session.user?.name?.split(" ")[0] || "Account"}
                    </span>
                    <svg
                      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                      className={`transition-transform duration-200 ${isProfileOpen ? "rotate-180" : ""}`}
                    >
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute top-[calc(100%+8px)] right-0 w-72 bg-white border border-[#E5E7EB] shadow-[0_8px_40px_rgba(0,0,0,0.12)] rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      {/* User Info */}
                      <div className="p-4 bg-gradient-to-br from-[#F0FBF9] to-[#F9FAFB] border-b border-[#E5E7EB]">
                        <div className="flex items-center gap-3">
                          <img
                            src={session.user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user?.name || "U")}&background=009282&color=fff`}
                            alt="Avatar"
                            className="w-12 h-12 rounded-xl border-2 border-white shadow-sm object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-[#1C1C1E] text-[15px] truncate">{session.user?.name || "User"}</p>
                            <p className="text-[12px] text-[#6B7280] truncate">{session.user?.email}</p>
                            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 bg-[#009282]/10 text-[#009282] rounded-full border border-[#009282]/20">
                              {session.user?.role || "Member"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        {[
                          { href: dashboardHref, label: t.nav.dashboard, icon: (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                          )},
                          { href: "/dashboard/profile", label: t.nav.profile, icon: (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                          )},
                          { href: propertiesHref, label: propertiesLabel, icon: (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                          )},
                          { href: "/settings", label: t.nav.settings, icon: (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
                          )},
                        ].map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-[#374151] hover:text-[#1C1C1E] hover:bg-[#F9FAFB] rounded-xl transition-all"
                          >
                            <span className="text-[#9CA3AF]">{item.icon}</span>
                            {item.label}
                          </Link>
                        ))}
                      </div>

                      {/* Sign Out */}
                      <div className="p-2 pt-0 border-t border-[#F3F4F6] mt-1">
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-3 px-3 py-2.5 text-[14px] font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* ── Logged Out ── */
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href="/auth/signin"
                    className="px-5 py-2.5 text-[14px] font-semibold text-[#374151] dark:text-gray-200 hover:text-[#1C1C1E] hover:bg-[#F9FAFB] rounded-xl transition-all"
                  >
                    {t.nav.signIn}
                  </Link>
                  <Link
                    href="/#sell-property"
                    className="px-5 py-2.5 text-[14px] font-bold text-white bg-gradient-to-r from-[#009282] to-[#00a896] rounded-xl shadow-[0_4px_12px_rgba(0,146,130,0.3)] hover:shadow-[0_6px_16px_rgba(0,146,130,0.4)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
                  >
                    {t.nav.sellCta}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <div
          className={`lg:hidden absolute top-[calc(100%+1px)] left-0 w-full bg-white/95 dark:bg-[#0F1F1D]/95 backdrop-blur-xl shadow-2xl border-b border-[#F3F4F6] dark:border-[#1C2E2C] overflow-hidden transition-all duration-300 ease-in-out ${
            isMenuOpen ? "max-h-[600px] opacity-100 visible" : "max-h-0 opacity-0 invisible"
          }`}
          ref={mobileMenuRef}
        >
          <div className="px-5 py-4 flex flex-col gap-1 max-h-[70vh] overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-semibold transition-all ${
                  isActive(item.href)
                    ? "text-[#009282] bg-[#F0FBF9]"
                    : "text-[#374151] hover:bg-[#F9FAFB]"
                }`}
              >
                <span>{item.icon}</span>
                {item.name}
              </Link>
            ))}


            {/* Mobile Language & Theme Switch (< sm) */}
            <div className="sm:hidden mt-2 pt-3 border-t border-[#F3F4F6] dark:border-white/10 flex items-center justify-between gap-3">
              <div
                className="flex items-center bg-[#F3F4F6] dark:bg-white/10 p-1 rounded-xl border border-[#E5E7EB] dark:border-white/10"
                role="group"
                aria-label="Mobile language switch"
              >
                <button
                  type="button"
                  onClick={() => setLang("nl")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold tracking-wider transition-all ${
                    lang === "nl"
                      ? "bg-[#009282] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-gray-300"
                  }`}
                >
                  NL
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold tracking-wider transition-all ${
                    lang === "en"
                      ? "bg-[#009282] text-white shadow-sm"
                      : "text-[#6B7280] dark:text-gray-300"
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-[#F3F4F6] dark:bg-white/10 text-[#0B1A18] dark:text-white border border-[#E5E7EB] dark:border-white/10"
              >
                <span>{isDark ? "🌙 Dark" : "☀️ Light"}</span>
              </button>
            </div>

            {/* Mobile Auth */}
            <div className="mt-3 pt-3 border-t border-[#F3F4F6]">  
              {session ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 px-4 py-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                    <img
                      src={session.user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user?.name || "U")}&background=009282&color=fff`}
                      alt="Avatar"
                      className="w-11 h-11 rounded-xl object-cover border-2 border-[#E5E7EB]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#1C1C1E] truncate">{session.user?.name}</p>
                      <p className="text-[12px] text-[#6B7280] truncate">{session.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={dashboardHref}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex-1 text-center py-3 rounded-xl text-[14px] font-bold text-[#009282] bg-[#F0FBF9] border border-[#B2DFDB] hover:bg-[#E0F5F3] transition-colors"
                    >
                      {t.nav.dashboard}
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex-1 py-3 rounded-xl text-[14px] font-bold text-red-500 bg-red-50 border border-red-100 hover:bg-red-100 transition-colors"
                    >
                      {t.nav.signOut}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/auth/signin"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-center py-3.5 rounded-xl text-[15px] font-semibold text-[#374151] border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors"
                  >
                    {t.nav.signIn}
                  </Link>
                  <Link
                    href="/#sell-property"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-center py-3.5 rounded-xl text-[15px] font-bold text-white bg-gradient-to-r from-[#009282] to-[#00a896] shadow-[0_4px_12px_rgba(0,146,130,0.3)] hover:shadow-[0_6px_16px_rgba(0,146,130,0.4)] transition-all"
                  >
                    {t.nav.sellCta}
                  </Link>
                </div>

)}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;