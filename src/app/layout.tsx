import type { Metadata, Viewport } from "next";
import { DM_Sans, Nunito } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { ClientRoot } from "@/components/shell";

const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const display = Nunito({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: "Bet On Yourself",
  description: "Your own money, back in your pocket, for weeks you stay clear of gambling.",
  applicationName: "Bet On Yourself",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Bet On Yourself", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#245C57",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} h-full`}>
      <body className="min-h-full antialiased">
        <Suspense fallback={<Boot />}>
          <ClientRoot>{children}</ClientRoot>
        </Suspense>
      </body>
    </html>
  );
}

function Boot() {
  return (
    <div className="min-h-dvh bg-bg px-6 py-16 text-ink">
      <p className="font-serif text-3xl">Bet On Yourself</p>
      <p className="mt-3 text-muted">Opening your place.</p>
    </div>
  );
}
