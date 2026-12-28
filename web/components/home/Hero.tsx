"use client";

import { useEffect, useRef } from "react";
import type { HomeContent } from "@/content/home";
import { vars } from "@/lib/css-vars";
import { frozenMoment, isFrozen, prefersStill } from "@/lib/freeze";
import { GARDEN, garden, type GardenRenderer, type Stone } from "@/lib/garden/garden";
import { Icon } from "./Icon";

/** Stone positions on narrow screens. */
const PHONE: Stone[] = [[-0.72, 9.0, 0.27, 0.2], [0.52, 8.0, 0.3, 0.21], [0.98, 12.6, 0.44, 0.33], [-1.0, 14.6, 0.46, 0.34]];
/** Length of one night in seconds. */
const LOOP = 24;

export function Hero({ content }: { content: HomeContent["hero"] }) {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jobsRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  // The timing and maths below are the design's own. The page is updated directly,
  // not through React state, because it changes on every frame.
  useEffect(() => {
    const hero = heroRef.current!, canvas = canvasRef.current!, digits = [...timeRef.current!.children], count = countRef.current!;
    const cards = [...jobsRef.current!.children].map((el) => ({ el: el as HTMLElement, w: 0, h: 0 }));
    const { jobs, onShift, finishedOne, finishedMany } = content;
    const still = prefersStill();
    const small = () => innerWidth < 1000;
    const horizon = () => (innerWidth < 700 ? 0.36 : small() ? 0.4 : 0.425);

    let G: GardenRenderer | null = null;
    try { G = garden(canvas, { keep: isFrozen() }); } catch {}
    // Without WebGL the CSS gradient behind the canvas shows instead.
    canvas.style.display = G ? "" : "none";

    let W = 0, H = 0, quality = 1, mx = 0, my = 0, tx = 0, ty = 0, prev = 0, clock = 0, slow = 0, frames = 0;
    let heroOn = true, raf = 0, resizeTimer = 0, active = true;

    function size() {
      W = hero.clientWidth;
      H = hero.clientHeight;
      if (G) {
        const d = Math.min(devicePixelRatio || 1, 1.6) * quality;
        canvas.width = (W * d) | 0;
        canvas.height = (H * d) | 0;
      }
      cards.forEach((c) => { c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; });
    }

    /** Draws one moment. u runs from 0 to 1 through the night. */
    function frame(u: number) {
      const wide = Math.min(1, W / H / 1.5);
      const stones = small() ? PHONE : GARDEN.stones.map(([x, ...rest]): Stone => [x * wide, ...rest]);
      const hz = horizon();
      const light = 0.5 * Math.min(1, Math.max(0, (u - 0.3) / 0.52));
      const pulse = jobs.map((j) => { const p = (u - j.at) / 0.085; return p > 0 && p < 1 ? p : 0; });
      G?.draw({ t: u * 9, light, horizon: hz, stones, pulse, mx, my });

      const now = jobs.filter((j) => u >= j.at).length;
      cards.forEach((c, i) => {
        const s = stones[i], visible = small() ? now - 1 === i : u >= jobs[i].at;
        c.el.classList.toggle("on", visible);
        const k = (1.55 * H) / s[1], x = W / 2 + (s[0] - mx * 0.1) * k, y = H * (1 - hz) - (s[3] * 1.42 - 1.75 - my * 0.05) * k;
        const stem = small() ? 16 : 18;
        const cx = Math.min(W - c.w - 12, Math.max(12, x - c.w / 2));
        c.el.style.setProperty("--stem", stem - 4 + "px");
        c.el.style.transform = `translate(${cx.toFixed(1)}px,${(y - c.h - stem - (visible ? 0 : -10)).toFixed(1)}px)`;
      });

      const m = (1320 + Math.min(1, u / 0.9) * 510) % 1440 | 0;
      const text = String((m / 60) | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      digits.forEach((d, i) => { if (d.textContent !== text[i]) d.textContent = text[i]; });
      const label = now ? `${now} ${now > 1 ? finishedMany : finishedOne}` : onShift;
      if (count.textContent !== label) count.textContent = label;
    }

    function kick() {
      if (!raf) { prev = 0; raf = requestAnimationFrame(loop); }
    }
    function loop(t: number) {
      raf = 0;
      if (!heroOn || document.hidden || isFrozen()) return;
      const dt = prev ? Math.min(0.1, (t - prev) / 1000) : 0;
      prev = t;
      clock = (clock + dt) % (LOOP + 7);
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      const c = clock + 0.9;
      frame(c < LOOP ? c / LOOP : c < LOOP + 4.5 ? 1 : Math.max(0, 1 - (c - LOOP - 4.5) / 2.5));
      // Lowers the canvas resolution on slow computers.
      if (dt && frames < 90) {
        frames++;
        if (dt > 0.03) slow++;
        if (frames === 60 && slow > 30 && quality > 0.55) { quality *= 0.72; size(); frames = slow = 0; }
      }
      raf = requestAnimationFrame(loop);
    }
    function again() {
      if (!active) return;
      size();
      if (still || isFrozen()) frame(frozenMoment());
    }

    const observer = new IntersectionObserver((entries) => {
      heroOn = entries[0].isIntersecting;
      if (heroOn && !still) kick();
    });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { tx = (e.clientX / W) * 2 - 1; ty = 1 - (e.clientY / H) * 2; }
    };
    const onVisible = () => { if (!document.hidden && !still) kick(); };
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(again, 120); };

    observer.observe(hero);
    hero.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", onVisible);
    addEventListener("resize", onResize);
    again();
    document.fonts?.ready.then(again);
    if (!still) kick();

    return () => {
      active = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      observer.disconnect();
      hero.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisible);
      removeEventListener("resize", onResize);
    };
  }, [content]);

  return (
    <header className="hero" id="top" ref={heroRef}>
      <canvas id="garden" aria-hidden="true" ref={canvasRef} />
      <div className="wrap htext">
        <h1>{content.title}</h1>
        <p>{content.text}</p>
        <div className="go">
          <a className="btn" href="#contact">{content.primary} <Icon name="arrow" /></a>
          <a className="btn line" href="#morning">{content.secondary}</a>
        </div>
      </div>
      <div className="clock" aria-hidden="true">
        <b id="time" ref={timeRef}><i>2</i><i>2</i><i>:</i><i>0</i><i>0</i></b>
        <span id="count" ref={countRef}>{content.onShift}</span>
      </div>
      <div id="jobs" ref={jobsRef}>
        {content.jobs.map((job) => (
          <div className="job" style={vars({ "--c": `var(${job.colour})` })} key={job.title}>
            <i><Icon name={job.icon} /></i><strong>{job.title}</strong><span>{job.detail}</span>
          </div>
        ))}
      </div>
      <p className="sample">{content.sample}</p>
    </header>
  );
}
