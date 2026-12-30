import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import {
  CookieConsentProvider,
  THEME_COOKIE_KEY,
} from "@/components/providers/CookieConsentProvider";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { CookiePreferencesModal } from "@/components/ui/CookiePreferencesModal";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { DEFAULT_THEME, THEMES, THEME_STORAGE_KEY } from "@/config/themes";
import { ScrollResetOnReload } from "@/components/providers/ScrollResetOnReload";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ElaMixed | Oficial Web",
    template: "%s | ElaMixed",
  },
  description:
    "Descarga multimedia local-first con detección automática, hashes y rescate de audio.",
};

const VALID_THEME_IDS = JSON.stringify(THEMES.map((t) => t.id));

const themeInitScript = `
  try {
    var valid = ${VALID_THEME_IDS};
    var saved = null;
    try { saved = window.localStorage.getItem("${THEME_STORAGE_KEY}"); } catch (e) {}
    if (!saved || valid.indexOf(saved) === -1) {
      var match = document.cookie.split("; ").find(function (r) {
        return r.indexOf("${THEME_COOKIE_KEY}=") === 0;
      });
      if (match) {
        saved = decodeURIComponent(match.split("=").slice(1).join("="));
      }
    }
    var themeToApply = valid.indexOf(saved) !== -1 ? saved : "${DEFAULT_THEME}";
    document.documentElement.setAttribute("data-theme", themeToApply);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "${DEFAULT_THEME}");
  }
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
        <CookieConsentProvider>
          <ThemeProvider>
            <ScrollToTop />
            <CookieBanner />
            <CookiePreferencesModal />
            <ScrollResetOnReload />
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </CookieConsentProvider>
      </body>
    </html>
  );
}