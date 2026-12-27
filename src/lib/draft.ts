/**
 * Placeholders are shown while working locally ("npm run dev") and in the draft
 * preview ("npm run preview:draft"). A normal build leaves them out.
 */
export const showPlaceholders = import.meta.env.DEV || import.meta.env.MODE === 'draft';

/** Drops records that still wait for real information, unless we are working on the site. */
export const visible = <T extends { isPlaceholder?: boolean }>(list: T[]): T[] =>
  list.filter((item) => showPlaceholders || !item.isPlaceholder);
