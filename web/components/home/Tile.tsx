"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { vars } from "@/lib/css-vars";

interface TileProps {
  title: string;
  text: string;
  /** Columns out of twelve. */
  span?: number;
  background: string;
  colour?: string;
  wide?: boolean;
  children: ReactNode;
}

/** A service card. Its small screen only moves while the card is in view. */
export function Tile({ title, text, span, background, colour, wide, children }: TileProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)),
      { threshold: 0.25 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      className={wide ? "t wide" : "t"}
      style={vars({ ...(span && { "--w": span }), "--b": background, ...(colour && { "--f": colour }) })}
      ref={ref}
    >
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </article>
  );
}
