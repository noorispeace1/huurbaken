"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { toast } from "react-toastify";
import { Calendar, CheckCircle2, CreditCard, Mail, Phone, User, X } from "lucide-react";
import { bookingFormSchema, extractZodErrors, type FieldErrors } from "@/lib/validations";
import { sendWeb3FormsNotification } from "@/lib/web3forms";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

export default function BookingModalButton({
  propertyId,
  propertyTitle,
  monthlyRent,
  ownerEmail,
}: {
  propertyId: string;
  propertyTitle: string;
  monthlyRent: number | string;
  ownerEmail?: string;
}) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [stripeLoading, setStripeLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      setUserName(session.user.name || "");
      setEmail(session.user.email || "");
    }
    const today = new Date();
    today.setDate(today.getDate() + 4);
    setBookingDate(today.toISOString().split("T")[0]);
  }, [session, isOpen]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please sign in to book an appointment!");
      return;
    }

    const parsed = extractZodErrors(bookingFormSchema, {
      userName,
      email,
      phone,
      bookingDate,
      additionalNotes,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.fieldErrors);
      toast.error(parsed.firstError);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch(`${BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          propertyTitle,
          monthlyRent,
          userId: session.user.id,
          userName: parsed.data.userName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          bookingDate: parsed.data.bookingDate,
          additionalNotes: parsed.data.additionalNotes || "",
          paymentStatus: "PENDING",
          status: "PENDING",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to book appointment.");
      }

      setCreatedBookingId(data._id || data.id || "CONFIRMED");

      const detailsMessage = [
        "Appointment & Booking successfully created!",
        `Property: ${propertyTitle}`,
        `Monthly Rent: €${monthlyRent}`,
        `User: ${parsed.data.userName} (${parsed.data.email})`,
        `Phone: ${parsed.data.phone}`,
        `Appointment Date: ${parsed.data.bookingDate}`,
        ownerEmail ? `Property Owner Email: ${ownerEmail}` : "",
        parsed.data.additionalNotes ? `Notes: ${parsed.data.additionalNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      // 1. Send confirmation email directly to the booking user + Web3Forms notification
      await sendWeb3FormsNotification({
        role: "Tenant",
        eventType: "TENANT_BOOKING_CREATED",
        senderName: parsed.data.userName,
        senderEmail: parsed.data.email,
        recipientEmail: parsed.data.email,
        subject: `[Huurbaken] Booking & Appointment Confirmed — ${propertyTitle}`,
        heading: "Your Appointment Is Booked!",
        badge: "Huurbaken Booking Confirmation",
        message: detailsMessage,
        metadata: {
          propertyId,
          propertyTitle,
          appointmentDate: parsed.data.bookingDate,
          phone: parsed.data.phone,
        },
      });

      // 2. Also notify Property Owner's email if different from the booking user
      if (ownerEmail && ownerEmail.toLowerCase() !== parsed.data.email.toLowerCase()) {
        await sendWeb3FormsNotification({
          role: "Owner",
          eventType: "OWNER_NEW_BOOKING_ALERT",
          senderName: parsed.data.userName,
          senderEmail: parsed.data.email,
          recipientEmail: ownerEmail,
          subject: `[Huurbaken] New Booking on Your Property — ${propertyTitle}`,
          heading: "New Tenant Booking Received",
          badge: "Huurbaken Owner Alert",
          message: detailsMessage,
        });
      }

      toast.success(`Booking confirmed! Confirmation email sent to ${parsed.data.email}.`);
    } catch (error: unknown) {
      console.error("Appointment booking error:", error);
      toast.error(error instanceof Error ? error.message : "Could not book appointment.");
    } finally {
      setLoading(false);
    }
  };

  const handleStripeCheckout = async () => {
    try {
      setStripeLoading(true);
      const res = await fetch("/api/checkout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          propertyTitle,
          monthlyRent,
          userName,
          email,
          phone,
          bookingDate,
          additionalNotes,
          existingBookingId: createdBookingId || "",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Stripe checkout is not configured yet.");
      }
      window.location.href = data.url;
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to start Stripe checkout.");
    } finally {
      setStripeLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!session?.user) {
            toast.error("Please sign in to book an appointment!");
            return;
          }
          setCreatedBookingId(null);
          setFieldErrors({});
          setIsOpen(true);
        }}
        className="w-full bg-[#009282] hover:bg-[#007A6C] text-white py-4 rounded-2xl text-[16px] font-bold transition-all shadow-[0_8px_20px_rgba(0,146,130,0.3)] hover:shadow-[0_10px_25px_rgba(0,146,130,0.4)] hover:-translate-y-1 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
      >
        Book Appointment
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1C1C1E] w-full max-w-[560px] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-gray-100 dark:border-white/10 overflow-hidden p-5 sm:p-8 my-auto animate-in zoom-in-95 duration-200">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createdBookingId ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#009282] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                  Appointment Successfully Created!
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto leading-relaxed">
                  Your appointment for <span className="font-bold">{propertyTitle}</span> on{" "}
                  <span className="font-bold">{bookingDate}</span> is saved and a confirmation notification has been sent via Web3Forms to the Owner & Admin.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleStripeCheckout}
                    disabled={stripeLoading}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#009282] text-[#009282] hover:bg-[#009282]/5 text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" />
                    {stripeLoading ? "Redirecting..." : `Pay €${monthlyRent} Online`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 px-5 py-3 rounded-xl bg-[#009282] hover:bg-[#007a6c] text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Book Property Appointment
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Confirm your viewing or rental appointment for {propertyTitle}.
                  </p>
                </div>

                <form onSubmit={handleBookAppointment} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        User Name
                      </label>
                      <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-[#009282] transition-colors">
                        <User className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                        <input
                          type="text"
                          value={userName}
                          onChange={(e) => {
                            setUserName(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, userName: undefined }));
                          }}
                          className="w-full bg-transparent outline-none text-gray-900 dark:text-white font-medium text-sm"
                        />
                      </div>
                      {fieldErrors.userName && (
                        <p className="text-xs font-semibold text-red-500">{fieldErrors.userName}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Email
                      </label>
                      <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-[#009282] transition-colors">
                        <Mail className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          className="w-full bg-transparent outline-none text-gray-900 dark:text-white font-medium text-sm"
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-xs font-semibold text-red-500">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Phone
                      </label>
                      <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-[#009282] transition-colors">
                        <Phone className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                        <input
                          type="tel"
                          placeholder="+49 170 1234567"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                          }}
                          className="w-full bg-transparent outline-none text-gray-900 dark:text-white font-medium text-sm placeholder-gray-400"
                        />
                      </div>
                      {fieldErrors.phone && (
                        <p className="text-xs font-semibold text-red-500">{fieldErrors.phone}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Appointment Date
                      </label>
                      <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-[#009282] transition-colors">
                        <Calendar className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                        <input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => {
                            setBookingDate(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, bookingDate: undefined }));
                          }}
                          className="w-full bg-transparent outline-none text-gray-900 dark:text-white font-medium text-sm cursor-pointer"
                        />
                      </div>
                      {fieldErrors.bookingDate && (
                        <p className="text-xs font-semibold text-red-500">{fieldErrors.bookingDate}</p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Additional Notes
                      </label>
                      <div className="border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 focus-within:border-[#009282] transition-colors">
                        <textarea
                          placeholder="Preferred viewing time or questions..."
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          rows={3}
                          className="w-full bg-transparent outline-none text-gray-900 dark:text-white font-medium text-sm resize-none placeholder-gray-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="px-5 py-2.5 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300 rounded-xl text-sm font-bold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2.5 bg-gradient-to-r from-[#009282] to-[#00a896] hover:from-[#007a6c] hover:to-[#009282] text-white rounded-xl text-sm font-bold transition-all shadow-[0_4px_12px_rgba(0,146,130,0.3)] active:scale-95 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? "Booking..." : "Create Appointment"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
