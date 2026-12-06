import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import PageTransition from "@/components/layout/PageTransition";
import { SkipToContentButton } from "@/components/navigation/SectionTriggers";
import { getSiteUrl } from "@/lib/cms/repository";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const siteUrl = getSiteUrl();

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('ebrahim-theme');
    var theme = (stored === 'light' || stored === 'dark')
      ? stored
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Ebrahim Amer | Front-End Engineer (React, Next.js & TypeScript)",
  description:
    "Front-End Engineer specializing in React.js, Next.js, TypeScript, modular UI architecture, bilingual interfaces, and web performance optimization.",
  keywords: [
    "Ebrahim Amer",
    "Front-End Engineer",
    "Frontend Developer",
    "React Developer",
    "Next.js Specialist",
    "TypeScript",
    "UI Engineering",
    "Web Performance",
  ],
  authors: [{ name: "Ebrahim Amer", url: siteUrl }],
  openGraph: {
    title: "Ebrahim Amer | Front-End Engineer (React, Next.js & TypeScript)",
    description:
      "Front-End Engineer specializing in React.js, Next.js, TypeScript, modular UI architecture, bilingual RTL/LTR interfaces, and web performance optimization.",
    url: siteUrl,
    siteName: "Ebrahim Amer Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: `${siteUrl}/Img/profile.webp`,
        width: 960,
        height: 1280,
        type: "image/webp",
        alt: "Ebrahim Amer — Front-End Engineer portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ebrahim Amer | Front-End Engineer (React, Next.js & TypeScript)",
    description:
      "Front-End Engineer specializing in React.js, Next.js, TypeScript, modular UI architecture, bilingual RTL/LTR interfaces, and web performance optimization.",
    images: [
      {
        url: `${siteUrl}/Img/profile.webp`,
        alt: "Ebrahim Amer — Front-End Engineer portrait",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${geistSans.className} theme-transition`}>
        <AppProvider>
          <SkipToContentButton />
          <PageTransition>{children}</PageTransition>
        </AppProvider>
      </body>
    </html>
  );
}
