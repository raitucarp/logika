import { match } from "ts-pattern";

/** Shapes that tell the clans apart without colour (each clan also has a colour-blind-safe hue). */
export type PalShape = "circle" | "triangle" | "square" | "diamond" | "ring" | "bar";

const SHAPES: PalShape[] = ["circle", "triangle", "square", "diamond", "ring", "bar"];

/** Okabe–Ito hues, readable for every common kind of colour blindness. */
const HUES = ["#E69F00", "#56B4E9", "#009E73", "#CC79A7", "#0072B2", "#D55E00"];
const HUES_3D = [0xe69f00, 0x56b4e9, 0x009e73, 0xcc79a7, 0x0072b2, 0xd55e00];

export const clanHue = (n: number) => HUES[n % HUES.length];
export const clanHue3D = (n: number) => HUES_3D[n % HUES_3D.length];
export const clanShape = (n: number) => SHAPES[n % SHAPES.length];

/** SVG path data of a clan mark centred on (0, 0) with radius r. */
export const markPath = (shape: PalShape, r: number) =>
  match(shape)
    .with("circle", () => `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z`)
    .with("triangle", () => `M0 ${-r} L${r} ${r * 0.8} L${-r} ${r * 0.8} Z`)
    .with("square", () => `M${-r * 0.85} ${-r * 0.85} H${r * 0.85} V${r * 0.85} H${-r * 0.85} Z`)
    .with("diamond", () => `M0 ${-r} L${r} 0 L0 ${r} L${-r} 0 Z`)
    .with("ring", () => `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0 Z M${-r * 0.45} 0 A${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.45} 0 A${r * 0.45} ${r * 0.45} 0 1 1 ${-r * 0.45} 0 Z`)
    .with("bar", () => `M${-r} ${-r * 0.4} H${r} V${r * 0.4} H${-r} Z`)
    .exhaustive();
