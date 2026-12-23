import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StickyCounsellingBar } from "@/components/layout/StickyCounsellingBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { AnalyticsScripts } from "@/components/layout/AnalyticsScripts";
import { CompareProvider } from "@/components/colleges/CompareProvider";
import { CompareTray } from "@/components/colleges/CompareTray";
import { StudentChatbot } from "@/components/ai/StudentChatbot";
import { getVerifiedPublishedDatabase } from "@/lib/ai/grounding";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const verified = await getVerifiedPublishedDatabase();
  const hasVerifiedData =
    verified.colleges.length > 0 ||
    verified.courses.length > 0 ||
    verified.exams.length > 0;

  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-blue-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <CompareProvider>
          <Navbar />
          <main id="main-content" className="flex-1 pb-24 lg:pb-0">
            {children}
          </main>
          <Footer />
          <CompareTray />
          <StudentChatbot hasVerifiedData={hasVerifiedData} />
          <StickyCounsellingBar />
          <WhatsAppButton />
          <CookieConsentBanner />
          <AnalyticsScripts />
        </CompareProvider>
      </body>
    </html>
  );
}
