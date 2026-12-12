import type { Metadata, Viewport } from "next";
import { Poppins, Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F97316",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Laptop Repair with Free Pickup in Mumbai`,
    template: `%s | ${siteConfig.name}`,
  },
  description:
    "Doorstep laptop repair with free pickup across Mumbai, Thane & Navi Mumbai. Written diagnosis report before repair. Pay only on delivery.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Laptop Repair with Free Pickup`,
    description:
      "Transparent diagnosis report, no advance payment, pay on delivery. Serving Mumbai, Thane and Navi Mumbai.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Laptop Repair with Free Pickup`,
    description:
      "Transparent diagnosis report, no advance payment, pay on delivery.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`${poppins.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        {children}
      </body>
    </html>
  );
}
