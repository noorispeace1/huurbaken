"use client";

import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { useSession } from "@/lib/auth-client";
import DashboardSpinner from "@/component/dashboard/DashboardSpinner";
import { sendWeb3FormsNotification } from "@/lib/web3forms";
import {
  Building2,
  CheckCircle2,
  Trash2,
  RefreshCw,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Mail,
  Search,
  Clock,
  ShieldCheck,
} from "lucide-react";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:5000";
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop";

export default function AdminPropertiesPage() {
  const { data: session } = useSession();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/properties/public`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const sorted = Array.isArray(data)
          ? [...data].sort((a, b) => {
              const aPending = a.status !== "APPROVED" ? 0 : 1;
              const bPending = b.status !== "APPROVED" ? 0 : 1;
              if (aPending !== bPending) return aPending - bPending;
              return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
            })
          : [];
        setProperties(sorted);
      }
    } catch (error) {
      console.error("Failed to fetch properties:", error);
      toast.error("Failed to load properties list");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleApprove = async (property) => {
    const id = property._id || property.id;
    try {
      setActionLoadingId(id);
      const res = await fetch(`${BASE_URL}/properties/approve/${id}`, {
        method: "PATCH",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setProperties((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: "APPROVED" } : p))
        );

        const targetOwnerEmail = property.ownerEmail;
        if (targetOwnerEmail) {
          await sendWeb3FormsNotification({
            role: "Admin",
            eventType: "PROPERTY_APPROVED",
            senderName: session?.user?.name || "Huurbaken Admin",
            senderEmail: session?.user?.email || "admin@gmail.com",
            recipientEmail: targetOwnerEmail,
            subject: `[Huurbaken] Property Approved — ${property.title}`,
            heading: "Your Property Listing Is Approved!",
            badge: "Huurbaken Approval Confirmation",
            message: [
              `Good news ${property.ownerName || "Owner"}!`,
              `Your property "${property.title}" in ${property.location} (€${property.monthlyRent || 0}/${property.rentType || "monthly"}) has been APPROVED by Huurbaken Admin and is now live.`,
              `Owner Email: ${targetOwnerEmail}`,
              `Approved By: ${session?.user?.email || "admin@gmail.com"}`,
            ].join("\n"),
            metadata: {
              propertyId: String(id),
              propertyTitle: String(property.title || ""),
              ownerEmail: String(targetOwnerEmail),
              status: "APPROVED",
            },
          });
        }

        toast.success(
          targetOwnerEmail
            ? `Property approved! Confirmation mail sent to ${targetOwnerEmail}.`
            : "Property approved successfully!"
        );
      } else {
        throw new Error(data.error || "Failed to approve property");
      }
    } catch (error) {
      console.error("Error approving property:", error);
      toast.error(error instanceof Error ? error.message : "Failed to approve property");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this property listing?")) {
      return;
    }

    try {
      setActionLoadingId(id);
      const res = await fetch(`${BASE_URL}/properties/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Property deleted successfully!");
        setProperties((prev) => prev.filter((p) => p._id !== id));
      } else {
        throw new Error(data.error || "Failed to delete property");
      }
    } catch (error) {
      console.error("Error deleting property:", error);
      toast.error(error instanceof Error ? error.message : "Failed to delete property");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardSpinner
        variant="section"
        label="Loading properties..."
        sublabel="Fetching all Huurbaken portfolio listings"
      />
    );
  }

  const totalCount = properties.length;
  const approvedCount = properties.filter((p) => p.status === "APPROVED").length;
  const pendingCount = totalCount - approvedCount;

  const filteredProperties = properties.filter((p) => {
    const isApproved = p.status === "APPROVED";
    const matchesTab =
      filter === "ALL" ||
      (filter === "APPROVED" && isApproved) ||
      (filter === "PENDING" && !isApproved);

    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.location?.toLowerCase().includes(q) ||
      p.ownerEmail?.toLowerCase().includes(q) ||
      p.ownerName?.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-6 pb-8">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#0B1A18] via-[#102825] to-[#009282] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#A7F3EB] text-xs font-bold uppercase tracking-wider mb-3">
            <Building2 className="w-3.5 h-3.5" />
            Admin Property Moderation
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Manage Properties</h1>
          <p className="text-sm text-white/80 mt-1 max-w-2xl">
            Review incoming owner submissions, approve listings with instant confirmation email, or remove properties cleanly.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProperties}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0B1A18] hover:bg-gray-100 text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer self-start lg:self-auto shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Listings
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#101C1A] rounded-2xl p-5 border border-gray-100 dark:border-white/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Properties</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{totalCount}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#009282]/10 text-[#009282] flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#101C1A] rounded-2xl p-5 border border-amber-100 dark:border-amber-500/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">Pending Review</p>
            <p className="text-3xl font-black text-amber-600 mt-1">{pendingCount}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#101C1A] rounded-2xl p-5 border border-emerald-100 dark:border-emerald-500/20 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Approved Live</p>
            <p className="text-3xl font-black text-emerald-600 mt-1">{approvedCount}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-[#101C1A] rounded-2xl p-4 border border-gray-100 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-gray-100 dark:bg-white/10 p-1 rounded-xl w-fit">
          {[
            { key: "ALL", label: `All (${totalCount})` },
            { key: "PENDING", label: `Pending (${pendingCount})` },
            { key: "APPROVED", label: `Approved (${approvedCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                filter === tab.key
                  ? "bg-white dark:bg-[#0F1F1D] text-[#009282] shadow-sm"
                  : "text-gray-500 dark:text-gray-300 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search title, city, or owner email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#009282]"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filteredProperties.length === 0 ? (
        <div className="bg-white dark:bg-[#101C1A] rounded-3xl border border-gray-100 dark:border-white/10 py-20 px-6 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-white/5 text-gray-400 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No matching properties</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Try switching filters or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProperties.map((property) => {
            const isApproved = property.status === "APPROVED";
            const isBusy = actionLoadingId === property._id;

            return (
              <div
                key={property._id}
                className="bg-white dark:bg-[#101C1A] rounded-3xl border border-gray-100 dark:border-white/10 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Image Header */}
                <div className="relative h-52 w-full bg-gray-100 dark:bg-white/5 overflow-hidden">
                  <img
                    src={property.imageUrl || FALLBACK_IMAGE}
                    alt={property.title || "Property"}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-sm backdrop-blur-md ${
                        isApproved
                          ? "bg-emerald-500/90 text-white"
                          : "bg-amber-500/95 text-white"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full bg-white ${!isApproved ? "animate-pulse" : ""}`} />
                      {property.status || "PENDING"}
                    </span>

                    <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-bold capitalize">
                      {property.propertyType || "Property"}
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
                    <p className="text-xl font-black drop-shadow">
                      €{Number(property.monthlyRent || 0).toLocaleString()}
                      <span className="text-xs font-medium text-white/80 ml-1">
                        /{property.rentType || "mo"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-gray-900 dark:text-white line-clamp-1">
                        {property.title || "Untitled Property"}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#009282] shrink-0" />
                        <span className="truncate">{property.location || "Germany"}</span>
                      </p>
                    </div>

                    {/* Specs */}
                    <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-gray-50 dark:bg-white/5 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span className="flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#009282]" />
                        {property.bedroom || 1} Beds
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Bath className="w-3.5 h-3.5 text-[#009282]" />
                        {property.bathroom || 1} Baths
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Maximize2 className="w-3.5 h-3.5 text-[#009282]" />
                        {property.propertySize || 0} sqft
                      </span>
                    </div>

                    {/* Owner Info */}
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-gray-100 dark:border-white/10 bg-[#F9FAFB] dark:bg-white/5">
                      <Mail className="w-4 h-4 text-[#009282] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                          Owner Contact
                        </p>
                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate">
                          {property.ownerEmail || "owner@huurbaken.de"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Approve & Delete Actions Only */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => handleApprove(property)}
                      disabled={isApproved || isBusy}
                      className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                        isApproved
                          ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700/40 cursor-not-allowed"
                          : "bg-[#009282] hover:bg-[#007a6c] text-white shadow-sm cursor-pointer active:scale-95"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isBusy && !isApproved ? "Approving..." : isApproved ? "Approved" : "Approve"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(property._id)}
                      disabled={isBusy}
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border border-red-200 dark:border-red-500/30 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
