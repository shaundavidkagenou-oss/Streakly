import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "STREAKLY — පුරුදු ගොඩනැගීමේ සහතිකය",
  description:
    "STREAKLY යනු ඔබේ එදිනෙදා පුරුදු ලස්සනට ගොඩනැගීමට, ප්‍රගතිය නිරීක්ෂණයට සහ ස්ට්‍රීක් රැකගැනීමට උදව් වන සිංහල යෙදුමකි. Shaun David Studios මගින් සංවර්ධයට යොදවන ලදී.",
  applicationName: "STREAKLY",
  manifest: `${process.env.NEXT_PUBLIC_STATIC_EXPORT === "1" ? "." : ""}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "STREAKLY",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/images/streakly-icon.png", sizes: "512x512", type: "image/png" },
      { url: "/images/streakly-icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  authors: [{ name: "Shaun David Studios" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#070a0f" },
    { media: "(prefers-color-scheme: light)", color: "#f2f5f7" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="si" className="dark" style={{ scrollBehavior: 'smooth' }}>
      <head>
        <meta name="color-scheme" content="dark light" />
        <meta name="theme-color" content="#070a0f" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          media="all"
        />
      </head>
      <body className="app-gradient antialiased">{children}</body>
    </html>
  );
}
