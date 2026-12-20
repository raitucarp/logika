import { match } from "ts-pattern";
import { constant } from "lodash-es";

/** Shapes that tell the clans apart without colour (each clan also has a colour-blind-safe hue). */
export type PairingAlternativeShape = "circle" | "triangle" | "square" | "diamond" | "ring" | "bar";

const SHAPES: PairingAlternativeShape[] = ["circle", "triangle", "square", "diamond", "ring", "bar"];

/** Okabe–Ito hues, readable for every common kind of colour blindness. */
const HUES = ["#E69F00", "#56B4E9", "#009E73", "#CC79A7", "#0072B2", "#D55E00"];
const HUES_3D = [0xe69f00, 0x56b4e9, 0x009e73, 0xcc79a7, 0x0072b2, 0xd55e00];

export const clanHue = (clanNumber: number) => HUES[clanNumber % HUES.length];
export const clanHue3D = (clanNumber: number) => HUES_3D[clanNumber % HUES_3D.length];
export const clanShape = (clanNumber: number) => SHAPES[clanNumber % SHAPES.length];

/** SVG path data of a clan mark centred on (0, 0) with radius r. */
export const markPath = (shape: PairingAlternativeShape, radius: number) =>
  match(shape)
    .with(
      "circle",
      constant(`M${-radius} 0 A${radius} ${radius} 0 1 0 ${radius} 0 A${radius} ${radius} 0 1 0 ${-radius} 0 Z`)
    )
    .with("triangle", constant(`M0 ${-radius} L${radius} ${radius * 0.8} L${-radius} ${radius * 0.8} Z`))
    .with(
      "square",
      constant(`M${-radius * 0.85} ${-radius * 0.85} H${radius * 0.85} V${radius * 0.85} H${-radius * 0.85} Z`)
    )
    .with("diamond", constant(`M0 ${-radius} L${radius} 0 L0 ${radius} L${-radius} 0 Z`))
    .with(
      "ring",
      constant(
        `M${-radius} 0 A${radius} ${radius} 0 1 0 ${radius} 0 A${radius} ${radius} 0 1 0 ${-radius} 0 Z M${-radius * 0.45} 0 A${radius * 0.45} ${radius * 0.45} 0 1 1 ${radius * 0.45} 0 A${radius * 0.45} ${radius * 0.45} 0 1 1 ${-radius * 0.45} 0 Z`
      )
    )
    .with("bar", constant(`M${-radius} ${-radius * 0.4} H${radius} V${radius * 0.4} H${-radius} Z`))
    .exhaustive();
