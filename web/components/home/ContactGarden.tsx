"use client";

import { useEffect, useRef } from "react";
import { isFrozen } from "@/lib/freeze";
import { garden, type GardenRenderer, type Stone } from "@/lib/garden/garden";

// Stones at 9 and beyond sit outside the picture. The shader always expects four.
const NARROW: Stone[] = [[-0.35, 9, 0.16, 0.12], [9, 30, 0.1, 0.1], [9, 31, 0.1, 0.1], [9, 32, 0.1, 0.1]];
const WIDE: Stone[] = [[-3.3, 9.4, 0.5, 0.38], [-1.7, 12.4, 0.62, 0.44], [9, 30, 0.1, 0.1], [9, 31, 0.1, 0.1]];

/** The morning garden behind the form. A still picture, redrawn when the size changes. */
export function ContactGarden() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, section = canvas.parentElement!;
    let renderer: GardenRenderer | null = null, timer = 0, active = true;
    try { renderer = garden(canvas, { keep: isFrozen() }); } catch {}
    canvas.style.display = renderer ? "" : "none";

    const draw = () => {
      if (!renderer || !active) return;
      const d = Math.min(devicePixelRatio || 1, 1.5), narrow = innerWidth < 900;
      canvas.width = (section.clientWidth * d) | 0;
      canvas.height = (section.clientHeight * d) | 0;
      renderer.draw({ t: 3, light: 1, horizon: narrow ? 0.13 : 0.33, stones: narrow ? NARROW : WIDE });
    };
    const onResize = () => { clearTimeout(timer); timer = window.setTimeout(draw, 120); };

    addEventListener("resize", onResize);
    draw();
    document.fonts?.ready.then(draw);
    return () => {
      active = false;
      clearTimeout(timer);
      removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas id="garden2" aria-hidden="true" ref={ref} />;
}
