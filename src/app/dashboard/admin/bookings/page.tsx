"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";
import AppointmentModal from "@/component/dashboard/AppointmentModal";
import { toast } from "react-toastify";
import { sendWeb3FormsNotification } from "@/lib/web3forms";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

export default function AdminBookingsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const loadBookingsData = useCallback(async () => {
    try {
      setLoading(true);
      const [bookingsRes, propsRes] = await Promise.all([
        fetch(`${BASE_URL}/bookings`),
        fetch(`${BASE_URL}/properties/public`),
      ]);
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setBookings(data);
      }
      if (propsRes.ok) {
        const propsData = await propsRes.json();
        setProperties(propsData);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookingsData();
  }, [loadBookingsData]);

  const handleConfirmBooking = async (booking) => {
    try {
      const res = await fetch(`${BASE_URL}/bookings/${booking._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b._id === booking._id ? { ...b, status: "CONFIRMED" } : b))
        );
        await sendWeb3FormsNotification({
          role: "Admin",
          eventType: "ADMIN_APPOINTMENT_CONFIRMED",
          senderName: session?.user?.name || "Huurbaken Admin",
          senderEmail: session?.user?.email || "admin@gmail.com",
          recipientEmail: booking.email,
          subject: `[Huurbaken Admin] Appointment Confirmed — ${booking.propertyTitle}`,
          message: `Admin confirmed appointment for "${booking.propertyTitle}" on ${booking.bookingDate || "Scheduled Date"}. Client: ${booking.userName || booking.email}.`,
        });
        toast.success("Appointment confirmed & Gmail notification dispatched!");
      }
    } catch {
      toast.error("Could not confirm appointment.");
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter =
      filter === "ALL"
        ? true
        : filter === "PAID"
        ? b.paymentStatus === "PAID"
        : b.paymentStatus === "PENDING" || !b.paymentStatus;

    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.userName?.toLowerCase().includes(q) ||
      b.email?.toLowerCase().includes(q) ||
      b.propertyTitle?.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === "PAID")
    .reduce((sum, b) => sum + Number(b.monthlyRent || 0), 0);

  return (
    <div className="max-w-[1600px] w-full mx-auto space-y-6 pb-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white mb-1">
            Platform Bookings & Appointments
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            Monitor, create, and confirm appointments across Germany.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-4 bg-white dark:bg-[#101C1A] px-4 sm:px-5 py-2.5 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase">Total Revenue</p>
              <p className="text-base sm:text-lg font-black text-[#009282]">
                €{totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="w-px h-7 bg-gray-200 dark:bg-white/10" />
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase">Appointments</p>
              <p className="text-base sm:text-lg font-black text-gray-900 dark:text-white">
                {bookings.length}
              </p>
            </div>
          </div>

          <AppointmentModal
            role="Admin"
            actorEmail={session?.user?.email || "admin@gmail.com"}
            actorName={session?.user?.name || "Huurbaken Admin"}
            properties={properties}
            onCreated={loadBookingsData}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#101C1A] rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 dark:border-white/10 overflow-hidden flex flex-col">
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-white/10 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-gray-50/50 dark:bg-white/5">
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/10 p-1 rounded-xl w-fit">
            {["ALL", "PAID", "PENDING"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  filter === f
                    ? "bg-white dark:bg-[#0F1F1D] text-[#009282] shadow-sm"
                    : "text-gray-500 dark:text-gray-300 hover:text-gray-900"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <svg
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tenant or property..."
              className="pl-10 pr-4 py-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#009282] w-full transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap min-w-[740px]">
            <thead className="bg-white dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
              <tr>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  Tenant Details
                </th>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  Property
                </th>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8">
                    <DashboardSpinner variant="inline" label="Loading bookings..." />
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="text-5xl mb-4">📭</div>
                    <p className="font-bold text-gray-900 dark:text-white text-lg mb-1">
                      No bookings found
                    </p>
                    <p className="text-gray-500 text-sm">No bookings match the current filter.</p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="hover:bg-gray-50/80 dark:hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                          {booking.userName?.[0] || booking.email?.[0] || "?"}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {booking.userName || "Unknown User"}
                          </p>
                          <p className="text-xs text-gray-500">{booking.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p
                        className="font-bold text-gray-900 dark:text-white truncate max-w-[200px]"
                        title={booking.propertyTitle}
                      >
                        {booking.propertyTitle || "Untitled Property"}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">
                        Ref: {booking.propertyId?.slice(-6) || "N/A"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-black text-gray-900 dark:text-white">
                        €{booking.monthlyRent || 0}
                      </p>
                      {booking.transactionId && (
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                          Txn: {booking.transactionId}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-medium">
                      {booking.bookingDate ||
                        new Date(booking.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {booking.paymentStatus === "PAID" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            PAID
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            PENDING
                          </span>
                        )}
                        {booking.status === "CONFIRMED" && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                            CONFIRMED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {booking.status !== "CONFIRMED" ? (
                        <button
                          type="button"
                          onClick={() => handleConfirmBooking(booking)}
                          className="px-3 py-1.5 rounded-lg bg-[#009282]/10 text-[#009282] hover:bg-[#009282] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Confirm & Notify
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-gray-400">Confirmed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredBookings.length > 0 && (
          <div className="p-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-between text-sm text-gray-500 bg-gray-50/50 dark:bg-white/5">
            <p>
              Showing <span className="font-bold text-gray-900 dark:text-white">{filteredBookings.length}</span>{" "}
              bookings
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
