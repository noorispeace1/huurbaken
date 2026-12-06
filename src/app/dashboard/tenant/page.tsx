"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

const StatCard = ({ label, value, icon }: { label: string; value: string | number; icon: string }) => (
  <div className="bg-white dark:bg-[#101C1A] rounded-2xl p-5 border border-[#F3F4F6] dark:border-white/10 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <p className="text-[12px] font-bold text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">{label}</p>
      <span className="text-xl">{icon}</span>
    </div>
    <p className="text-2xl font-black text-[#1C1C1E] dark:text-white">{value}</p>
  </div>
);

const TenantDashboard = () => {
  const { data: session } = useSession();
  const [bookingsCount, setBookingsCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTenantStats = async () => {
      if (!session?.user?.email) {
        setLoading(false);
        return;
      }
      try {
        const [bookingsRes, favsRes] = await Promise.all([
          fetch(`${BASE_URL}/bookings/${session.user.email}`),
          session.user.id ? fetch(`${BASE_URL}/favorites/ids/${session.user.id}`) : Promise.resolve(null),
        ]);
        if (bookingsRes.ok) {
          const b = await bookingsRes.json();
          setBookingsCount(Array.isArray(b) ? b.length : 0);
          setPaidCount(Array.isArray(b) ? b.filter((item) => item.paymentStatus === "PAID").length : 0);
        }
        if (favsRes && favsRes.ok) {
          const f = await favsRes.json();
          setFavoritesCount(Array.isArray(f) ? f.length : 0);
        }
      } catch {
        // Fallback to zero counts
      } finally {
        setLoading(false);
      }
    };
    fetchTenantStats();
  }, [session?.user?.email, session?.user?.id]);

  if (loading) {
    return <DashboardSpinner variant="section" label="Loading tenant overview..." />;
  }

  const stats = [
    { label: "Total Appointments", value: bookingsCount, icon: "🗓️" },
    { label: "Saved Favorites", value: favoritesCount, icon: "❤️" },
    { label: "Confirmed / Paid", value: paidCount, icon: "🏠" },
    { label: "Profile Status", value: session?.user ? "Active" : "Guest", icon: "👤" },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-8">
      <div className="bg-gradient-to-r from-[#0B1A18] via-[#102926] to-[#009282] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white mb-1.5 flex items-center gap-2">
            Welcome Back, {session?.user?.name?.split(" ")[0] || "Tenant"} 👋
          </h2>
          <p className="text-sm text-white/80 max-w-xl">
            Manage your property appointments, favorites, and profile across Huurbaken Germany.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/properties"
            className="px-4 py-2.5 rounded-xl bg-white text-[#0B1A18] text-xs sm:text-sm font-bold hover:bg-gray-100 transition-colors"
          >
            Browse Properties
          </Link>
          <Link
            href="/dashboard/tenant/my-bookings"
            className="px-4 py-2.5 rounded-xl bg-white/15 text-white border border-white/25 text-xs sm:text-sm font-bold hover:bg-white/25 transition-colors"
          >
            My Bookings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={i} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#101C1A] rounded-2xl border border-[#F3F4F6] dark:border-white/10 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[#1C1C1E] dark:text-white mb-4 uppercase tracking-wider">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/dashboard/tenant/my-bookings"
              className="p-4 rounded-xl border border-gray-100 dark:border-white/10 hover:border-[#009282] transition-colors"
            >
              <p className="font-bold text-sm text-[#1C1C1E] dark:text-white">View Appointments</p>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Track upcoming viewings & payments</p>
            </Link>
            <Link
              href="/dashboard/tenant/favorites"
              className="p-4 rounded-xl border border-gray-100 dark:border-white/10 hover:border-[#009282] transition-colors"
            >
              <p className="font-bold text-sm text-[#1C1C1E] dark:text-white">Saved Homes</p>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Review properties you shortlisted</p>
            </Link>
          </div>
        </div>

        <div className="bg-white dark:bg-[#101C1A] rounded-2xl border border-[#F3F4F6] dark:border-white/10 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[#1C1C1E] dark:text-white mb-4 uppercase tracking-wider">
            Recent Activity
          </h3>
          <div className="flex flex-col gap-3 text-sm text-[#6B7280] dark:text-gray-300">
            <p>• Connected to Huurbaken live German portfolio.</p>
            <p>• {bookingsCount} total appointment(s) recorded under {session?.user?.email}.</p>
            <p>• Web3Forms instant booking confirmations enabled.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
