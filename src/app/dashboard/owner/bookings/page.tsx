"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";
import AppointmentModal from "@/component/dashboard/AppointmentModal";
import { toast } from "react-toastify";
import { sendWeb3FormsNotification } from "@/lib/web3forms";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

export default function OwnerBookingsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!session?.user?.email) return;
    try {
      setLoading(true);
      const [bookingsRes, propsRes] = await Promise.all([
        fetch(`${BASE_URL}/bookings/owner/${session.user.email}`),
        fetch(`${BASE_URL}/properties/owner/${session.user.email}`),
      ]);
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(data);
      }
      if (propsRes.ok) {
        const propsData = await propsRes.json();
        setProperties(propsData);
      }
    } catch (error) {
      console.error("Failed to fetch owner bookings:", error);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.email]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmAppointment = async (booking) => {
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
          role: "Owner",
          eventType: "OWNER_APPOINTMENT_CONFIRMED",
          senderName: session?.user?.name || "Property Owner",
          senderEmail: session?.user?.email || "owner@huurbaken.de",
          recipientEmail: booking.email,
          subject: `[Huurbaken] Owner Confirmed Appointment — ${booking.propertyTitle}`,
          message: `Appointment successfully confirmed by Owner for ${booking.propertyTitle} (${booking.bookingDate || "Scheduled"}). Tenant: ${booking.userName || booking.email}.`,
        });
        toast.success("Appointment confirmed & Gmail notification sent!");
      }
    } catch {
      toast.error("Failed to confirm appointment.");
    }
  };

  return (
    <div className="max-w-[1600px] w-full mx-auto space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Bookings & Appointments
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage viewing appointments and completed payments for your properties.
          </p>
        </div>

        <AppointmentModal
          role="Owner"
          actorEmail={session?.user?.email}
          actorName={session?.user?.name}
          properties={properties}
          onCreated={loadData}
        />
      </div>

      <div className="bg-white dark:bg-[#101C1A] rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300 min-w-[680px]">
            <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-5 py-4">Tenant</th>
                <th className="px-5 py-4">Property</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Appointment Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8">
                    <DashboardSpinner variant="inline" label="Loading bookings..." />
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-3">📄</div>
                    <p className="font-medium text-gray-900 dark:text-white mb-1">No bookings yet</p>
                    <p className="text-sm">Tenant bookings and your appointments will appear here.</p>
                  </td>
                </tr>
              ) : (
                bookings.map((booking, index) => (
                  <tr key={booking._id || index} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                          {booking.userName?.[0] || booking.email?.[0] || "?"}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate">
                            {booking.userName || "Unknown Tenant"}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{booking.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-[180px]">
                        {booking.propertyTitle || "Property"}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">
                        {booking.transactionId || `ID: ${booking.propertyId?.slice(-6)}`}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-bold text-gray-900 dark:text-white">
                      €{booking.monthlyRent || 0}
                    </td>
                    <td className="px-5 py-4 text-gray-500">
                      {booking.bookingDate ||
                        new Date(booking.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            booking.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {booking.paymentStatus || "PENDING"}
                        </span>
                        {booking.status === "CONFIRMED" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                            CONFIRMED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {booking.status !== "CONFIRMED" ? (
                        <button
                          type="button"
                          onClick={() => handleConfirmAppointment(booking)}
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
      </div>
    </div>
  );
}
