import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";

import { MobileTabBar, SidebarNav } from "@/components/app-nav";
import { SiteFooter } from "@/components/site-footer";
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
        <div className="flex flex-1">
          {profile ? <SidebarNav /> : null}
          <main id="main-content" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
        <SiteFooter />
        {/* Spacer so the fixed mobile tab bar never covers the footer. */}
        {profile ? (
          <div
            aria-hidden
            className="h-[calc(68px+env(safe-area-inset-bottom))] md:hidden"
          />
        ) : null}
        {profile ? <MobileTabBar /> : null}
      </body>
    </html>
  );
}
