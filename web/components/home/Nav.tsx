"use client";

import { useEffect, useState } from "react";
import type { HomeContent } from "@/content/home";
import { LogoMark } from "./Icon";

export function Nav({ brand, content }: { brand: string; content: HomeContent["nav"] }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setSolid(scrollY > innerHeight * 0.72);
    addEventListener("scroll", update, { passive: true });
    update();
    return () => removeEventListener("scroll", update);
  }, []);

  const className = [solid && "solid", open && "open"].filter(Boolean).join(" ");

  return (
    <nav id="nav" aria-label={content.label} className={className || undefined}>
      <div className="wrap">
        <a className="logo" href="#top"><LogoMark />{brand}</a>
        <ul id="menu" onClick={() => setOpen(false)}>
          {content.links.map((link) => (
            <li key={link.href}><a href={link.href}>{link.label}</a></li>
          ))}
        </ul>
        <a className="btn" href="#contact">
          <span className="lg">{content.cta}</span><span className="sm">{content.ctaShort}</span>
        </a>
        <button id="burger" aria-label={content.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 8h18M3 16h18" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
