import type { Metadata, Viewport } from "next";
import { ChatButton } from "@/components/chat/ChatButton";
import "@/styles/site.css";
import "@/styles/pages.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  // Keeps search engines away until launch is approved.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function HungarianLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu">
      <body>{children}<ChatButton language="hu" /></body>
    </html>
  );
}
