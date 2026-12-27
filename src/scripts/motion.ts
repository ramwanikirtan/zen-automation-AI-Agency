/** Small helpers shared by the moving sections. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = matchMedia('(min-width: 900px)');
export const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Runs now, and at most once per frame while the page scrolls or changes size. */
export function onScroll(run: () => void) {
  let waiting = false;
  const ask = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      run();
    });
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  run();
}
