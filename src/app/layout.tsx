import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TRPCProvider } from "@/trpc/provider";
import { getLocale } from 'next-intl/server'

export const dynamic = 'force-dynamic'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://pingpongtournament.app"),
  title: {
    default: "PingPongTournament.app",
    template: "%s | PingPongTournament.app",
  },
  description: "PingPongTournament.app – track matches, rankings, and stats for your table tennis tournaments — free.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  keywords: [
    "table tennis",
    "ping pong",
    "tournaments",
    "matches",
    "rankings",
    "stats",
    "free",
    "free ping pong",
    "free table tennis tournament manager",
  ],
  applicationName: "PingPongTournament.app",
  authors: [{ name: "PingPongTournament.app" }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: "PingPongTournament.app",
    description:
      "Track matches, rankings, and stats for your table tennis tournaments — free.",
    siteName: "PingPongTournament.app",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PingPongTournament.app",
    description:
      "Track matches, rankings, and stats for your table tennis tournaments — free.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale()
  const dir = locale && locale.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr'
  return (
    <html lang={locale} dir={dir}>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
