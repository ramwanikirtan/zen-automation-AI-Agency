import type { CSSProperties } from "react";

/** Lets a style object carry CSS custom properties such as "--n". */
export function vars(style: CSSProperties & Record<`--${string}`, string | number>): CSSProperties {
  return style;
}
