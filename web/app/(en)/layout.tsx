import type { Metadata, Viewport } from "next";
import "@/styles/site.css";

export const metadata: Metadata = {
  title: "Zen Automation home",
  description:
    "Zen Automation builds AI agents that answer customers, file invoices, fill your calendar and chase quotes.",
  // Keeps search engines away until launch is approved.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
