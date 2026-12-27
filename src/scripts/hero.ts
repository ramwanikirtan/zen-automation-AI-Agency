/**
 * Decides whether the live 3D line is worth loading. Phones, reduced motion and
 * browsers without WebGL keep the still SVG that is already in the HTML.
 */
const hero = document.querySelector<HTMLElement>('[data-hero]');
const wide = matchMedia('(min-width: 900px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

async function start() {
  if (!hero || !wide.matches || calm.matches) return;
  try {
    const [{ gsap }, { ScrollTrigger }, { default: Lenis }, { mountHeroLine }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('lenis'),
      import('./hero-line'),
    ]);
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Let the SVG finish drawing before the live line takes its place.
    const drawn = Math.max(0, 1450 - performance.now());
    await new Promise((done) => setTimeout(done, drawn));

    const line = mountHeroLine(hero);
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom 25%',
      onUpdate: (self) => line.setProgress(self.progress),
      onRefresh: (self) => line.setProgress(self.progress),
    });
  } catch (error) {
    console.warn('Hero line stays still:', error);
  }
}

start();
