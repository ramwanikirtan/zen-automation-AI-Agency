"use client";

import { useEffect, useRef } from "react";
import { isFrozen } from "@/lib/freeze";
import { garden, type GardenRenderer, type Stone } from "@/lib/garden/garden";

export type Scene = "night" | "dawn" | "lost";

/** How far the night has gone, from 0 to 0.5 as in the home page's garden. */
const LIGHT: Record<Scene, number> = { night: 0.12, dawn: 0.27, lost: 0.04 };
/** Stones as a share of half the width, so they stay on the right at every size. */
const STONES: Record<Scene, Stone[]> = {
  night: [[0.42, 9.2, 0.42, 0.3], [0.8, 10.4, 0.6, 0.46], [0.6, 15, 0.7, 0.5], [9, 40, 0.1, 0.1]],
  dawn: [[0.72, 9.4, 0.62, 0.48], [0.4, 12.5, 0.42, 0.3], [9, 40, 0.1, 0.1], [9, 41, 0.1, 0.1]],
  lost: [[0.62, 8.6, 0.4, 0.3], [9, 40, 0.1, 0.1], [9, 41, 0.1, 0.1], [9, 42, 0.1, 0.1]],
};

/** The garden behind a page title. A still picture, redrawn when the size changes. */
export function HeadGarden({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, section = canvas.parentElement!;
    let renderer: GardenRenderer | null = null, active = true;
    try { renderer = garden(canvas, { keep: isFrozen() }); } catch {}
    // Without WebGL the CSS gradient behind the canvas shows instead.
    canvas.style.display = renderer ? "" : "none";
    if (!renderer) return;

    const draw = () => {
      if (!active) return;
      const d = Math.min(devicePixelRatio || 1, 1.5), W = section.clientWidth, H = section.clientHeight;
      canvas.width = (W * d) | 0;
      canvas.height = (H * d) | 0;
      const stones = STONES[scene].map(([x, z, r, h]): Stone => [(x * W * z) / (2 * 1.55 * H), z, r, h]);
      renderer.draw({ t: 3, light: LIGHT[scene], horizon: 0.4, stones });
    };
    // Also follows the height, which changes when the font arrives.
    const observer = new ResizeObserver(draw);
    observer.observe(section);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [scene]);

  return <canvas aria-hidden="true" ref={ref} />;
}
