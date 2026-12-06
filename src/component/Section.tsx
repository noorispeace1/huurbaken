"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building,
  Building2,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  FileText,
  Home,
  LayoutDashboard,
  SearchCheck,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const houseCities = [
  "Berlin",
  "Munich",
  "Hamburg",
  "Frankfurt",
  "Cologne",
  "Stuttgart",
  "Düsseldorf",
  "Leipzig",
  "Dresden",
  "Bremen",
  "Bonn",
  "Münster",
];

const germanStates = [
  "Baden-Württemberg",
  "Bayern",
  "Berlin",
  "Brandenburg",
  "Bremen",
  "Hamburg",
  "Hessen",
  "Mecklenburg-Vorpommern",
  "Niedersachsen",
  "Nordrhein-Westfalen",
  "Rheinland-Pfalz",
  "Sachsen",
];

const buildingCities = [
  "Berlin Mitte",
  "München Schwabing",
  "Hamburg Altona",
  "Köln Ehrenfeld",
  "Frankfurt am Main",
  "Stuttgart West",
  "Düsseldorf Pempelfort",
  "Leipzig Zentrum",
  "Dresden Neustadt",
  "Hannover List",
  "Nürnberg Nord",
  "Freiburg im Breisgau",
];

const portalLinks = [
  { label: "Submit Rented House", href: "/#sell-property" },
  { label: "Submit Apartment Block", href: "/#sell-property" },
  { label: "How Huurbaken Works", href: "/services" },
  { label: "48h Direct Valuation", href: "/services" },
  { label: "Acquired Portfolio", href: "/properties" },
  { label: "Owner Portal Login", href: "/auth/signin" },
  { label: "Owner Dashboard", href: "/dashboard/owner" },
  { label: "Market Insights & Guides", href: "/blog" },
];

export default function ExtraSections() {
  const { t } = useLanguage();
  const p = t.portal;

  const catIcons = [Home, Building2, Building];
  const benefitIcons = [UserCheck, Sparkles, ShieldCheck];
  const guideIcons = [SearchCheck, FileCheck2, FileText];

  return (
    <div className="w-full py-10">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* ── 1. Three Category Cards (Matching Screenshot 1 Top Block) ── */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A18] dark:text-white tracking-tight">
              {p.catTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#6B7280] dark:text-gray-300 mt-2">
              {p.catSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {p.cats.map((cat, idx) => {
              const Icon = catIcons[idx % catIcons.length];
              return (
                <Link
                  key={cat.title}
                  href={cat.href}
                  className="bg-white dark:bg-[#101C1A] rounded-2xl p-6 sm:p-7 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_30px_rgba(0,146,130,0.1)] hover:border-[#009282]/40 transition-all text-center flex flex-col items-center group"
                >
                  <div className="inline-flex items-center gap-2 text-[#009282] font-bold text-[15px] mb-2.5">
                    <Icon className="w-5 h-5" />
                    <span>{cat.title}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-gray-300 leading-relaxed mb-4 flex-1">
                    {cat.desc}
                  </p>
                  <span className="text-xs font-extrabold text-[#1C1C1E] dark:text-[#A7F3EB] group-hover:text-[#009282] transition-colors">
                    {cat.cta}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── 2. Two Action Cards ("Get started now...") ── */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A18] dark:text-white tracking-tight">
              {p.startTitle}
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-gray-300 mt-2">{p.startSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {p.startCards.map((card, idx) => {
              const Icon = idx === 0 ? Building2 : UserCheck;
              return (
                <div
                  key={card.title}
                  className="bg-white dark:bg-[#101C1A] rounded-2xl p-6 sm:p-8 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#009282]/10 text-[#009282] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-lg font-extrabold text-[#1C1C1E] dark:text-white">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[#6B7280] dark:text-gray-300 leading-relaxed">
                        {card.desc}
                      </p>
                      <ul className="space-y-2 pt-1">
                        {card.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#374151] dark:text-gray-200"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#009282] shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pl-0 sm:pl-16">
                    <Link
                      href={card.href}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#009282] hover:bg-[#007A6C] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
                    >
                      {card.cta}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 3. Three Benefit Cards ("More certainty...") ── */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A18] dark:text-white tracking-tight">
              {p.benefitTitle}
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-gray-300 mt-2">{p.benefitSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {p.benefits.map((item, idx) => {
              const Icon = benefitIcons[idx % benefitIcons.length];
              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-[#101C1A] rounded-2xl p-6 sm:p-7 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] text-center flex flex-col items-center"
                >
                  <div className="inline-flex items-center gap-2 text-[#009282] font-bold text-[15px] mb-2.5">
                    <Icon className="w-5 h-5" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#6B7280] dark:text-gray-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. About Bullets Card + Huurbaken Trust Seals (2-Column Split) ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-[#101C1A] rounded-2xl p-6 sm:p-9 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-center">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1C1C1E] dark:text-white leading-snug mb-5">
              {p.aboutTitle}
            </h3>
            <ul className="space-y-3">
              {p.aboutBullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-xs sm:text-[13.5px] text-[#4B5563] dark:text-gray-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#009282] shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#101C1A] rounded-2xl p-6 sm:p-8 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-5">
            {/* Seal 1 */}
            <div className="w-44 rounded-2xl border-2 border-[#009282]/30 bg-white dark:bg-[#0B1A18] p-4 text-center shadow-sm">
              <div className="w-11 h-11 rounded-full bg-[#009282] text-white flex items-center justify-center mx-auto mb-2.5 shadow">
                <Award className="w-6 h-6" />
              </div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#009282]">
                {p.trustTopTitle}
              </p>
              <p className="text-[10px] font-bold text-[#0B1A18] dark:text-white mt-1">
                {p.trustTopSub}
              </p>
              <div className="mt-2.5 pt-2 border-t border-gray-200/70 dark:border-white/10 text-[10px] font-bold text-[#009282]">
                1. Platz • Direct Buyer
              </div>
            </div>

            {/* Seal 2 */}
            <div className="w-44 rounded-2xl border-2 border-[#0B1A18]/15 dark:border-white/15 bg-gradient-to-b from-gray-50 to-white dark:from-white/5 dark:to-[#101C1A] p-4 text-center shadow-sm">
              <div className="w-11 h-11 rounded-full bg-[#0B1A18] dark:bg-[#009282] text-white flex items-center justify-center mx-auto mb-2.5 shadow">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#1C1C1E] dark:text-white">
                {p.trustSealTitle}
              </p>
              <p className="text-[10px] font-medium text-[#6B7280] dark:text-gray-400 mt-1">
                {p.trustSealSub}
              </p>
              <div className="mt-2.5 pt-2 border-t border-gray-200/70 dark:border-white/10 text-[10px] font-bold text-[#009282]">
                Huurbaken GmbH
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. Guides & Services (3 Chevron Link Columns) ── */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A18] dark:text-white tracking-tight">
                {p.guidesTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-gray-300 mt-1.5">
                {p.guidesSubtitle}
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#009282] hover:text-[#007A6C] transition-colors shrink-0"
            >
              {p.allGuides}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {p.guideCols.map((col, idx) => {
              const Icon = guideIcons[idx % guideIcons.length];
              return (
                <div key={col.heading} className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1C1E] dark:text-white pb-2">
                    <Icon className="w-4 h-4 text-[#009282]" />
                    <span>{col.heading}</span>
                  </div>
                  <div className="bg-white dark:bg-[#101C1A] rounded-2xl border border-gray-200/80 dark:border-white/10 divide-y divide-gray-100 dark:divide-white/10 overflow-hidden shadow-xs">
                    {col.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="flex items-center justify-between gap-2 px-4 py-3 text-xs sm:text-[13px] font-medium text-[#374151] dark:text-gray-200 hover:bg-[#F0FBF9] dark:hover:bg-white/5 hover:text-[#009282] transition-colors group"
                      >
                        <span className="truncate">{item.label}</span>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#009282] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 6. Wide Promo Card (Phone Portal Preview Left + Actions Right) ── */}
        <section className="bg-white dark:bg-[#101C1A] rounded-3xl p-6 sm:p-10 border border-gray-200/80 dark:border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 flex justify-center">
            {/* Sleek Phone Mockup showcasing Huurbaken Mobile Experience */}
            <div className="w-52 rounded-[28px] border-[5px] border-[#1C1C1E] dark:border-gray-700 bg-[#F8FAFB] dark:bg-[#0B1615] p-3 shadow-xl">
              <div className="w-16 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-3" />
              <div className="bg-[#0B1A18] rounded-xl p-3 text-white mb-2.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <img src="/huurbaken-icon.svg" alt="Huurbaken" className="w-4 h-4 rounded" />
                  <span className="text-[11px] font-extrabold">Huurbaken DE</span>
                </div>
                <p className="text-[10px] text-[#009282] font-bold">48h Direct Valuation</p>
              </div>
              <div className="space-y-2">
                <div className="bg-white dark:bg-white/5 rounded-xl p-2.5 border border-gray-100 dark:border-white/10">
                  <p className="text-[10px] font-bold text-[#1C1C1E] dark:text-white">Berlin Altbau Block</p>
                  <p className="text-[10px] font-extrabold text-[#009282]">€3,200 / mo • 8 Units</p>
                </div>
                <div className="bg-white dark:bg-white/5 rounded-xl p-2.5 border border-gray-100 dark:border-white/10">
                  <p className="text-[10px] font-bold text-[#1C1C1E] dark:text-white">Munich Rented House</p>
                  <p className="text-[10px] font-extrabold text-[#009282]">€2,650 / mo • Approved</p>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1C1C1E] dark:text-white">
              {p.promoTitle}
            </h3>
            <p className="text-xs sm:text-[14px] text-[#6B7280] dark:text-gray-300 leading-relaxed max-w-2xl">
              {p.promoDesc}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <Link
                href="/#sell-property"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1A18] hover:bg-black text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                <Send className="w-4 h-4 text-[#009282]" />
                {p.promoBtnPrimary}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#009282] hover:bg-[#007A6C] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                <LayoutDashboard className="w-4 h-4" />
                {p.promoBtnSecondary}
              </Link>
            </div>
          </div>
        </section>

        {/* ── 7. Four-Column German Markets Directory (Above Footer) ── */}
        <section className="pt-8 border-t border-gray-200 dark:border-white/10 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div>
            <h4 className="font-extrabold text-[#1C1C1E] dark:text-white mb-3">{p.dirCol1}</h4>
            <ul className="space-y-1.5 text-[#6B7280] dark:text-gray-400">
              {houseCities.map((city) => (
                <li key={city}>
                  <Link
                    href={`/properties?location=${encodeURIComponent(city)}`}
                    className="hover:text-[#009282] transition-colors"
                  >
                    Rented Homes {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-[#1C1C1E] dark:text-white mb-3">{p.dirCol2}</h4>
            <ul className="space-y-1.5 text-[#6B7280] dark:text-gray-400">
              {germanStates.map((state) => (
                <li key={state}>
                  <Link
                    href={`/properties?location=${encodeURIComponent(state)}`}
                    className="hover:text-[#009282] transition-colors"
                  >
                    {state}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-[#1C1C1E] dark:text-white mb-3">{p.dirCol3}</h4>
            <ul className="space-y-1.5 text-[#6B7280] dark:text-gray-400">
              {buildingCities.map((area) => (
                <li key={area}>
                  <Link
                    href={`/properties?location=${encodeURIComponent(area.split(" ")[0])}`}
                    className="hover:text-[#009282] transition-colors"
                  >
                    Buildings in {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-[#1C1C1E] dark:text-white mb-3">{p.dirCol4}</h4>
            <ul className="space-y-1.5 text-[#6B7280] dark:text-gray-400">
              {portalLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#009282] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
