import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/500.css";
import "@fontsource/geist-sans/600.css";
import "@fontsource/geist-sans/700.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import "@fontsource/orbitron/500.css";
import "@fontsource/orbitron/600.css";
import "@fontsource/orbitron/700.css";
import "@fontsource/orbitron/800.css";
import "@fontsource/quicksand/400.css";
import "@fontsource/quicksand/500.css";
import "@fontsource/quicksand/600.css";
import "@fontsource/quicksand/700.css";
import "./globals.css";
import { RexaProvider } from "@/components/providers/RexaProvider";

export const metadata: Metadata = {
  title: "RexaCloud — Game Hosting, Cloud VPS, VDS & Dedicated Servers",
  description:
    "Premium game hosting, Ryzen 9 9950X Cloud VPS, VDS & Bare Metal Dedicated Servers by RexaCloud. High-performance infrastructure with 99.99% uptime, 4.0 Tbps DDoS protection & 24/7 support.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className="antialiased min-h-screen bg-gray-50 dark:bg-[#0a0b0f] text-gray-900 dark:text-white transition-colors duration-300"
      >
        <RexaProvider>{children}</RexaProvider>
      </body>
    </html>
  );
}
