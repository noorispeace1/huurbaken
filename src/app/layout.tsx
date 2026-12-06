import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import Navbar from "@/component/Navbar";
import Footer from "@/component/Footer";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import GlobalErrorListener from "@/component/GlobalErrorListener";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "Huurbaken | Direct Acquisition of Rented Homes & Buildings in Germany",
  description:
    "Huurbaken is a German real estate company that buys rented houses and apartment buildings directly from property owners. Bilingual NL & EN.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/huurbaken-icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Prevent dark-mode flash on page load */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('huurbaken-theme') || localStorage.getItem('rentdesh-theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden bg-white dark:bg-[#0B1A18] text-[#0B1A18] dark:text-[#FFFFFF] transition-colors duration-300">
        <ThemeProvider>
          <LanguageProvider>
            <Navbar />
            
            <main className="flex-1 w-full flex flex-col">
              {children}
            </main>
            <Footer />
            <GlobalErrorListener />
            <ToastContainer position="bottom-right" autoClose={3000} />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
