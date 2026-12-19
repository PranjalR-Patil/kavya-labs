import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SITE_CONFIG } from "@/lib/siteConfig";
import AuthProvider from "@/components/AuthProvider";
import { auth } from "@/auth";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.appUrl),
  title: {
    default: "Kavya Labs — Make Your Business Smarter with AI",
    template: "%s | Kavya Labs",
  },
  description: SITE_CONFIG.description,
  keywords: [
    "Kavya Labs",
    "AI workflow automation",
    "business intelligence",
    "AI solutions Bengaluru",
    "practical AI for teams",
    "knowledge management",
  ],
  authors: [{ name: SITE_CONFIG.name }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_CONFIG.appUrl,
    siteName: SITE_CONFIG.name,
    title: "Kavya Labs — Make Your Business Smarter with AI",
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Kavya Labs — Make Your Business Smarter with AI",
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }) {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-white text-[#0b1220] antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[#0b1220] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          Skip to main content
        </a>
        <AuthProvider session={session}>{children}</AuthProvider>
      </body>
    </html>
  );
}
