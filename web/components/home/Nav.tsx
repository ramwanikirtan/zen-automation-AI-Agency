"use client";

import { useEffect, useState } from "react";
import type { HomeContent } from "@/content/home";
import { LANGUAGE_NAMES, other, path, type Language, type PageKey } from "@/content/site";
import { LogoMark } from "./Icon";

interface NavProps {
  brand: string;
  content: HomeContent["nav"];
  language: Language;
  page: PageKey | "missing";
}

export function Nav({ brand, content, language, page }: NavProps) {
  const home = page === "home";
  const [solid, setSolid] = useState(page === "contact");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // The other pages have a shorter picture at the top, or none.
    const update = () => setSolid(page === "contact" || scrollY > (home ? innerHeight * 0.72 : 40));
    addEventListener("scroll", update, { passive: true });
    update();
    return () => removeEventListener("scroll", update);
  }, [home, page]);

  const current = page === "missing" ? undefined : path(language, page);
  const className = [solid && "solid", open && "open"].filter(Boolean).join(" ");

  return (
    <nav id="nav" aria-label={content.label} className={className || undefined}>
      <div className="wrap">
        <a className="logo" href={home ? "#top" : path(language, "home")}><LogoMark />{brand}</a>
        <ul id="menu" onClick={() => setOpen(false)}>
          {content.links.map((link) => (
            <li key={link.href}><a href={link.href} aria-current={link.href === current ? "page" : undefined}>{link.label}</a></li>
          ))}
          <li data-added="">
            <a href={path(other(language), page === "missing" ? "home" : page)} lang={other(language)} hrefLang={other(language)}>
              {LANGUAGE_NAMES[other(language)]}
            </a>
          </li>
        </ul>
        <a className="btn" href={page === "privacy" || page === "missing" ? path(language, "contact") : "#contact"}>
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
