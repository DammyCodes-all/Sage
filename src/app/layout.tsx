import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";

import { AppChrome } from "@/components/app-chrome";
import { SiteHeader } from "@/components/site-header";
import { getCurrentProfile } from "@/lib/participant";

import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sage: understand code before you trust it",
    template: "%s - Sage",
  },
  description:
    "Sage quizzes you on code an AI gave you, traces what it actually does, and drills the concepts you keep missing.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1511" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const profile = await getCurrentProfile();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${instrumentSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <AppChrome authed={profile !== null}>{children}</AppChrome>
      </body>
    </html>
  );
}
