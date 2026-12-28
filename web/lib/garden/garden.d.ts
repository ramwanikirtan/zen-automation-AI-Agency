export type Stone = [x: number, z: number, radius: number, height: number];

export interface GardenState {
  t?: number;
  light: number;
  horizon: number;
  mx?: number;
  my?: number;
  stones: Stone[];
  pulse?: number[];
}

export interface GardenRenderer {
  draw(state: GardenState): void;
}

export const GARDEN: { eye: number[]; pitch: number; fov: number; stones: Stone[] };
export const FRAG: string;
export function garden(canvas: HTMLCanvasElement, options: { keep?: boolean }): GardenRenderer | null;
