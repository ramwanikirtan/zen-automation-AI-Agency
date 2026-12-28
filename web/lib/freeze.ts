/**
 * Test switches from the approved design. The design comparison sets KEEP to stop the
 * animation and U (0 to 1) to choose the moment of the night. Visitors never set them.
 */
declare global {
  interface Window {
    KEEP?: boolean;
    U?: number;
  }
}

export const isFrozen = () => Boolean(window.KEEP);
export const frozenMoment = () => window.U ?? 1;
export const prefersStill = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
