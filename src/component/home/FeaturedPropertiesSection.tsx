"use client";

import React from "react";
import Link from "next/link";
import FavoriteButton from "@/component/dashboard/FavoriteButton";
import { useLanguage } from "@/context/LanguageContext";
import type { Property } from "@/types";

interface FeaturedPropertiesSectionProps {
  properties: Property[];
  userId?: string;
  favoriteIds: string[];
}

export default function FeaturedPropertiesSection({
  properties,
  userId,
  favoriteIds,
}: FeaturedPropertiesSectionProps) {
  const { t } = useLanguage();

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <span className="inline-block text-[#009282] font-bold uppercase tracking-widest text-xs mb-3">
            {t.home.featuredEyebrow}
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-[#1C1C1E] dark:text-white tracking-tight mb-2">
            {t.home.featuredTitle}
          </h2>
          <p className="text-[#6B7280] dark:text-gray-300 text-[15px] max-w-2xl leading-relaxed">
            {t.home.featuredSubtitle}
          </p>
        </div>
        <Link
          href="/properties"
          className="inline-flex items-center justify-center bg-[#009282]/10 hover:bg-[#009282] text-[#009282] hover:text-white px-6 py-3 rounded-xl font-bold transition-all"
        >
          {t.home.exploreAll}
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white dark:bg-[#121E1C] border border-gray-100 dark:border-white/10 rounded-[32px] p-16 text-center flex flex-col items-center justify-center min-h-[360px] shadow-sm">
          <h3 className="text-xl font-black text-[#1C1C1E] dark:text-white mb-2">
            {t.home.noProperties}
          </h3>
          <p className="text-[#6B7280] dark:text-gray-300 text-[15px] max-w-sm">
            {t.home.noPropertiesSub}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {properties.map((property) => (
            <div
              key={property._id}
              className="group bg-white dark:bg-[#121E1C] rounded-[24px] border border-gray-100 dark:border-white/10 overflow-hidden shadow-[0_2px_15px_rgb(0,0,0,0.02)] hover:shadow-[0_15px_40px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 relative"
            >
              <div className="relative h-[260px] w-full bg-gray-50 overflow-hidden">
                {property.imageUrl ? (
                  <img
                    src={property.imageUrl}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1500ms] ease-out"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="absolute top-4 left-4 bg-[#009282] px-3 py-1.5 rounded-full text-[11px] font-black text-white shadow-sm uppercase tracking-wider">
                  {property.propertyType || "Property"}
                </div>

                <FavoriteButton
                  propertyId={property._id}
                  initialIsFavorited={favoriteIds.includes(property._id)}
                />
              </div>

              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-[19px] font-black text-[#1C1C1E] dark:text-white line-clamp-1 flex-1 pr-4">
                    {property.title || "Untitled Property"}
                  </h3>
                  <span className="text-[#009282] font-black shrink-0 text-lg">
                    €{property.monthlyRent}
                  </span>
                </div>
                <div className="flex items-center text-[#6B7280] dark:text-gray-400 text-[13px] font-semibold mb-5">
                  <span className="line-clamp-1">{property.location}</span>
                </div>

                <div className="flex items-center gap-5 py-4 border-t border-gray-100 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-[13px] text-[#4B5563] dark:text-gray-300">
                    <span className="font-bold text-[#1C1C1E] dark:text-white">
                      {property.bedroom || 0}
                    </span>{" "}
                    {t.home.beds}
                  </div>
                  <div className="flex items-center gap-1.5 text-[13px] text-[#4B5563] dark:text-gray-300">
                    <span className="font-bold text-[#1C1C1E] dark:text-white">
                      {property.bathroom || 0}
                    </span>{" "}
                    {t.home.baths}
                  </div>
                  <div className="flex items-center gap-1.5 text-[13px] text-[#4B5563] dark:text-gray-300">
                    <span className="font-bold text-[#1C1C1E] dark:text-white">
                      {property.propertySize || 0}
                    </span>{" "}
                    {t.home.sqft}
                  </div>
                </div>

                <div className="mt-2">
                  <Link
                    href={userId ? `/dashboard/tenant/my-bookings/${property._id}` : `/auth/signin`}
                    className="w-full block text-center bg-[#0B1A18] hover:bg-[#009282] text-white py-3 rounded-xl text-[14px] font-bold transition-all shadow-sm hover:shadow-md"
                  >
                    {t.home.viewDetails}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
