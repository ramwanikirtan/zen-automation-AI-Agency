"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Leads"],
  ["/admin/team", "Team"],
  ["/admin/projects", "Projects"],
  ["/admin/faqs", "Questions"],
  ["/admin/privacy", "Personal data"],
];

export function AdminNav() {
  const path = usePathname();
  const current = (href: string) => (href === "/admin" ? path === "/admin" || path.startsWith("/admin/leads") : path.startsWith(href));
  return (
    <nav aria-label="Dashboard">
      {LINKS.map(([href, label]) => (
        <Link href={href} prefetch={false} aria-current={current(href) ? "page" : undefined} key={href}>{label}</Link>
      ))}
    </nav>
  );
}
