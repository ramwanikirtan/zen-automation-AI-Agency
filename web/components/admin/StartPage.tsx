import type { ReactNode } from "react";
import { LogoMark } from "@/components/home/Icon";

/** The frame of the pages you see before signing in. */
export function StartPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="start">
      <div className="card">
        <p className="brand"><LogoMark />Zen Automation</p>
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
