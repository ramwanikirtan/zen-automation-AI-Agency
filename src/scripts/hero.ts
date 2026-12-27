/**
 * Decides whether the live 3D line is worth loading. Phones, reduced motion and
 * browsers without WebGL keep the still SVG that is already in the HTML.
 */
import { calm, clamp, onScroll, wide } from './motion';

const hero = document.querySelector<HTMLElement>('[data-hero]');

async function start() {
  if (!hero || !wide.matches || calm) return;
  try {
    const { mountHeroLine } = await import('./hero-line');

    // Let the SVG finish drawing before the live line takes its place.
    const drawn = Math.max(0, 1450 - performance.now());
    await new Promise((done) => setTimeout(done, drawn));

    const line = mountHeroLine(hero);
    onScroll(() => line.setProgress(clamp(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight * 0.25))));
  } catch (error) {
    console.warn('Hero line stays still:', error);
  }
}

start();
