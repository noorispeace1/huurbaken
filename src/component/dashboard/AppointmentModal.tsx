"use client";

import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Calendar, CheckCircle2, Mail, Phone, User, X, Building } from "lucide-react";
import { bookingFormSchema, extractZodErrors, type FieldErrors } from "@/lib/validations";
import { sendWeb3FormsNotification } from "@/lib/web3forms";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

interface PropertyOption {
  _id: string;
  title: string;
  monthlyRent?: number;
  ownerEmail?: string;
}

export default function AppointmentModal({
  role,
  actorEmail,
  actorName,
  properties,
  onCreated,
}: {
  role: "Owner" | "Admin";
  actorEmail?: string;
  actorName?: string;
  properties: PropertyOption[];
  onCreated?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [propertyId, setPropertyId] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdMsg, setCreatedMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!propertyId && properties.length > 0) {
      setPropertyId(properties[0]._id);
    }
    if (!bookingDate) {
      const next = new Date();
      next.setDate(next.getDate() + 2);
      setBookingDate(next.toISOString().split("T")[0]);
    }
  }, [properties, propertyId, bookingDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

    const selectedProp = properties.find((p) => p._id === propertyId);
    if (!selectedProp) {
      toast.error("Please select a property.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch(`${BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: selectedProp._id,
          propertyTitle: selectedProp.title,
          monthlyRent: selectedProp.monthlyRent || 0,
          userName: parsed.data.userName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          bookingDate: parsed.data.bookingDate,
          additionalNotes: parsed.data.additionalNotes || `Created by ${role} (${actorEmail || "dashboard"})`,
          status: "CONFIRMED",
          paymentStatus: "PENDING",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to create appointment");
      }

      const msgText = [
        `Appointment successfully created by ${role}!`,
        `Property: ${selectedProp.title}`,
        `Client / Tenant: ${parsed.data.userName} (${parsed.data.email})`,
        `Phone: ${parsed.data.phone}`,
        `Date: ${parsed.data.bookingDate}`,
        `Created By: ${role} (${actorEmail || "N/A"})`,
        parsed.data.additionalNotes ? `Notes: ${parsed.data.additionalNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      await sendWeb3FormsNotification({
        role,
        eventType: `${role.toUpperCase()}_APPOINTMENT_CREATED`,
        senderName: actorName || parsed.data.userName,
        senderEmail: actorEmail || parsed.data.email,
        recipientEmail: parsed.data.email,
        subject: `[Huurbaken] Appointment Confirmed — ${selectedProp.title}`,
        heading: "Appointment Successfully Created!",
        badge: `Huurbaken ${role} Booking`,
        message: msgText,
      });

      if (selectedProp.ownerEmail && selectedProp.ownerEmail.toLowerCase() !== parsed.data.email.toLowerCase()) {
        await sendWeb3FormsNotification({
          role: "Owner",
          eventType: "OWNER_APPOINTMENT_ALERT",
          senderName: parsed.data.userName,
          senderEmail: parsed.data.email,
          recipientEmail: selectedProp.ownerEmail,
          subject: `[Huurbaken] Appointment Scheduled on ${selectedProp.title}`,
          heading: "Property Appointment Scheduled",
          badge: "Huurbaken Owner Notification",
          message: msgText,
        });
      }

      setCreatedMsg(
        `Appointment successfully created for "${selectedProp.title}" (${parsed.data.bookingDate}). Confirmation sent to ${role} Gmail.`
      );
      toast.success("Appointment successfully created! Confirmation sent.");
      onCreated?.();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not create appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCreatedMsg("");
          setFieldErrors({});
          setIsOpen(true);
        }}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#009282] hover:bg-[#007a6c] text-white text-sm font-bold shadow-sm transition-all cursor-pointer shrink-0"
      >
        <Calendar className="w-4 h-4" />
        Create Appointment
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#101C1A] w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl border border-gray-100 dark:border-white/10 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                {role} Appointment Setup
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createdMsg ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#009282] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-black text-gray-900 dark:text-white">
                  Appointment Successfully Created!
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">{createdMsg}</p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#009282] text-white text-sm font-bold"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                    Property
                  </label>
                  <div className="relative flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2.5">
                    <Building className="w-4 h-4 text-gray-400 mr-2.5 shrink-0" />
                    <select
                      value={propertyId}
                      onChange={(e) => setPropertyId(e.target.value)}
                      className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-white font-medium"
                    >
                      {properties.map((p) => (
                        <option key={p._id} value={p._id} className="dark:bg-[#101C1A]">
                          {p.title} (€{p.monthlyRent || 0})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Client Name
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2.5">
                      <User className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Lukas Weber"
                        className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                    {fieldErrors.userName && (
                      <p className="text-xs text-red-500 mt-1">{fieldErrors.userName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Email
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2.5">
                      <Mail className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="client@example.de"
                        className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="text-xs text-red-500 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Phone
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2.5">
                      <Phone className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+49 170 9876543"
                        className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="text-xs text-red-500 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Appointment Date
                    </label>
                    <div className="flex items-center border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2.5">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-transparent outline-none text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                    {fieldErrors.bookingDate && (
                      <p className="text-xs text-red-500 mt-1">{fieldErrors.bookingDate}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                    Notes
                  </label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Appointment instructions or walkthrough details..."
                    className="w-full border border-gray-200 dark:border-white/10 rounded-xl p-3 bg-transparent outline-none text-sm text-gray-900 dark:text-white resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-sm font-bold text-gray-600 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || properties.length === 0}
                    className="px-5 py-2.5 rounded-xl bg-[#009282] hover:bg-[#007a6c] text-white text-sm font-bold disabled:opacity-50"
                  >
                    {submitting ? "Creating..." : "Create & Notify"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
