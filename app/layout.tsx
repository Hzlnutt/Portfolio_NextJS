import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#08090d',
};

export const metadata: Metadata = {
  title: "Timothy | IoT Engineer & Software Developer",
  description:
    "Timothy's portfolio — architecting scalable IoT systems, connecting hardware to cloud, and building robust full-stack software solutions.",
  keywords: [
    "timothy",
    "portfolio",
    "iot engineer",
    "software developer",
    "embedded systems",
    "full-stack",
    "react",
    "next.js",
    "esp32",
    "mqtt",
  ],
  authors: [{ name: "Timothy" }],
  openGraph: {
    title: "Timothy | IoT Engineer & Software Developer",
    description:
      "Architecting scalable systems that connect hardware to the cloud. Building robust software solutions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--background)] text-[var(--foreground)]`}
      >
        {children}
      </body>
    </html>
  );
}
