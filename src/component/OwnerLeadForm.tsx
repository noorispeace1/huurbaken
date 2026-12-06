"use client";

import React, { useState } from "react";
import { toast } from "react-toastify";
import { Building2, CheckCircle2, Mail, MapPin, Phone, Send, User } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ownerLeadSchema, extractZodErrors, type FieldErrors } from "@/lib/validations";
import { sendWeb3FormsNotification } from "@/lib/web3forms";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";

export default function OwnerLeadForm() {
  const { t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formData, setFormData] = useState({
    ownerName: "",
    email: "",
    phone: "",
    propertyType: "rented_house",
    location: "",
    unitsCount: "1",
    monthlyRental: "",
    askingPrice: "",
    notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = extractZodErrors(ownerLeadSchema, formData);
    if (!parsed.success) {
      setFieldErrors(parsed.fieldErrors);
      toast.error(parsed.firstError);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        await sendWeb3FormsNotification({
          role: "Owner",
          eventType: "OWNER_ACQUISITION_APPOINTMENT",
          senderName: parsed.data.ownerName,
          senderEmail: parsed.data.email,
          recipientEmail: "Admin & Owner Gmail",
          subject: `[Huurbaken] Owner Acquisition Inquiry — ${parsed.data.location}`,
          message: [
            "Appointment & valuation inquiry successfully created!",
            `Owner: ${parsed.data.ownerName}`,
            `Email: ${parsed.data.email}`,
            `Phone: ${parsed.data.phone}`,
            `Location: ${parsed.data.location}`,
            `Type: ${parsed.data.propertyType} (${parsed.data.unitsCount} unit/s)`,
            parsed.data.monthlyRental ? `Monthly Rent: €${parsed.data.monthlyRental}` : "",
            parsed.data.askingPrice ? `Asking Price: €${parsed.data.askingPrice}` : "",
            parsed.data.notes ? `Notes: ${parsed.data.notes}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        });
        setSubmitted(true);
        toast.success(t.leadForm.successTitle);
      } else {
        toast.error(data.error || "Could not submit your details.");
      }
    } catch {
      toast.error("Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="sell-property"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 my-12 scroll-mt-24"
    >
      <div className="bg-[#0B1A18] rounded-[32px] p-6 sm:p-10 lg:p-14 border border-white/10 shadow-xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#009282]/20 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#009282]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-center">
          {/* Left: Value Proposition */}
          <div className="text-white space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-widest border border-white/15">
              <Building2 className="w-3.5 h-3.5 text-[#009282]" />
              {t.leadForm.eyebrow}
            </span>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {t.leadForm.title}
            </h2>

            <p className="text-gray-300 text-[15px] leading-relaxed">
              {t.leadForm.subtitle}
            </p>

            <ul className="space-y-3.5 pt-2">
              {t.leadForm.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-gray-200 font-medium">
                  <CheckCircle2 className="w-5 h-5 text-[#009282] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Owner Property & Contact Form */}
          <div className="bg-white dark:bg-[#101C1A] rounded-3xl p-6 sm:p-8 shadow-xl border border-gray-100 dark:border-white/10">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#009282]/10 text-[#009282] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-xl font-black text-[#1C1C1E] dark:text-white">
                  {t.leadForm.successTitle}
                </h3>
                <p className="text-sm text-[#6B7280] dark:text-gray-300 max-w-md mx-auto">
                  {t.leadForm.successMessage}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      ownerName: "",
                      email: "",
                      phone: "",
                      propertyType: "rented_house",
                      location: "",
                      unitsCount: "1",
                      monthlyRental: "",
                      askingPrice: "",
                      notes: "",
                    });
                  }}
                  className="mt-2 px-6 py-3 rounded-xl bg-[#009282] hover:bg-[#007A6C] text-white text-sm font-bold transition-all"
                >
                  {t.leadForm.submitAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.ownerName} *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="ownerName"
                        required
                        value={formData.ownerName}
                        onChange={handleChange}
                        placeholder={t.leadForm.ownerNamePlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.email} *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t.leadForm.emailPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.phone} *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder={t.leadForm.phonePlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.propertyType}
                    </label>
                    <select
                      name="propertyType"
                      value={formData.propertyType}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-[#172825] text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                    >
                      <option value="rented_house">{t.leadForm.types.rented_house}</option>
                      <option value="apartment_building">{t.leadForm.types.apartment_building}</option>
                      <option value="multi_family">{t.leadForm.types.multi_family}</option>
                      <option value="mixed_use">{t.leadForm.types.mixed_use}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.location} *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="location"
                        required
                        value={formData.location}
                        onChange={handleChange}
                        placeholder={t.leadForm.locationPlaceholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.unitsCount}
                    </label>
                    <input
                      type="number"
                      min={1}
                      name="unitsCount"
                      value={formData.unitsCount}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.monthlyRental}
                    </label>
                    <input
                      type="number"
                      min={0}
                      name="monthlyRental"
                      value={formData.monthlyRental}
                      onChange={handleChange}
                      placeholder="3500"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      {t.leadForm.askingPrice}
                    </label>
                    <input
                      type="number"
                      min={0}
                      name="askingPrice"
                      value={formData.askingPrice}
                      onChange={handleChange}
                      placeholder="950000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4B5563] dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    {t.leadForm.notes}
                  </label>
                  <textarea
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder={t.leadForm.notesPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:border-[#009282] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#009282] to-[#00a896] hover:opacity-95 text-white font-bold text-sm shadow-lg shadow-[#009282]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? t.leadForm.submitting : t.leadForm.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
