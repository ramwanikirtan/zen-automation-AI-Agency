import type { Metadata, Viewport } from "next";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s, Zen Automation dashboard" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
