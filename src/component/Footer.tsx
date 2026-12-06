"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const LinkedinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Footer = () => {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-2">
      <div className="rounded-3xl overflow-hidden shadow-lg border border-black/5 dark:border-white/10">
      {/* Primary Dark Band (#0B1A18) */}
      <div className="bg-[#0B1A18] text-white py-10 px-6 sm:px-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img src="/huurbaken-icon.svg" alt="Huurbaken" className="w-8 h-8 object-contain" />
              <span className="font-extrabold text-xl tracking-tight text-white">
                Huur<span className="text-[#009282]">baken</span> GmbH
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-300 font-medium">
              <Link href="/services" className="hover:text-white transition-colors">
                {t.nav.services}
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/properties" className="hover:text-white transition-colors">
                {t.nav.properties}
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/blog" className="hover:text-white transition-colors">
                {t.nav.blog}
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/#sell-property" className="hover:text-white transition-colors">
                {t.nav.sellCta}
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/dashboard" className="hover:text-white transition-colors">
                {t.nav.dashboard}
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/services" className="hover:text-white transition-colors">
                Impressum & GDPR (DE)
              </Link>
            </div>

            <p className="text-[11px] text-gray-400 max-w-2xl leading-relaxed">
              {t.footer.description}
            </p>
          </div>

          {/* Right Badge (Matching Screenshot 1 Seal Box) */}
          <div className="flex items-center gap-3 bg-white/5 border border-white/15 rounded-2xl px-4 py-3 shrink-0">
            <ShieldCheck className="w-7 h-7 text-[#009282]" />
            <div>
              <p className="text-xs font-extrabold text-white">100% Direct Acquisition</p>
              <p className="text-[10px] text-gray-300">Germany • Zero Commission</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Surface Strip (#FFFFFF) */}
      <div className="bg-white dark:bg-[#0F1F1D] border-t border-gray-200 dark:border-white/10 py-4 px-6 sm:px-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#0B1A18] dark:text-gray-300">
              Follow Huurbaken:
            </span>
            <div className="flex items-center gap-2">
              {[
                { label: "Facebook", Icon: FacebookIcon },
                { label: "Twitter", Icon: TwitterIcon },
                { label: "Instagram", Icon: InstagramIcon },
                { label: "LinkedIn", Icon: LinkedinIcon },
              ].map(({ label, Icon }) => (
                <Link
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg border border-gray-200 dark:border-white/10 flex items-center justify-center text-[#0B1A18] dark:text-gray-300 hover:text-[#009282] hover:border-[#009282] transition-colors"
                >
                  <Icon />
                </Link>
              ))}
            </div>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} Huurbaken GmbH • {t.footer.rights}
          </p>

          {/* Language Switcher */}
          <div className="flex items-center gap-2 text-xs font-bold">
            <Globe className="w-4 h-4 text-[#009282]" />
            <button
              type="button"
              onClick={() => setLang("nl")}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                lang === "nl"
                  ? "bg-[#009282] text-white"
                  : "text-[#0B1A18] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}
            >
              NL
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                lang === "en"
                  ? "bg-[#009282] text-white"
                  : "text-[#0B1A18] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
};

export default Footer;
