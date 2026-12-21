import type React from "react";
import type { CssVariableStyle } from "@/lib/css-variables";
import { clamp, map, max, min, replace, trim } from "lodash-es";
import heroCopy from "@/data/copy/home-hero.json";
import { heroArt as heroArtStyles } from "./HomeHero.styles";

/** Back to front; --d is a layer's nearness, which the CSS scroll timeline turns into travel. */
export const LAYERS = [
  { id: "sky", depth: 0.04 },
  { id: "far", depth: 0.16 },
  { id: "mid", depth: 0.3 },
  { id: "village", depth: 0.5 },
  { id: "front", depth: 0.85 },
] as const;
export type HeroLayer = (typeof LAYERS)[number];

export interface HeroLabel {
  id: string;
  layer: string;
  family: string;
  text: string;
  /** Where the element sits, in % of the layer art. */
  at: number[];
  /** The element's outline, [x, y] points in % of the layer art: the spotlight lifts only what lies inside. */
  shape: number[][];
  /** Share of the outline's height that fades out at its foot, where the element stands on ground or haze. */
  fade?: number;
  /** Where the name tag sits on laptops, in px from that point. */
  to: number[];
  /** Where it sits on narrower screens; a label without one shows on laptops only. */
  phoneTo?: number[];
}

export const heroLabels: HeroLabel[] = heroCopy.labels;
type Family = keyof typeof heroCopy.families;
const { families } = heroCopy;
const isFamily = (family: string): family is Family => family in families;
/** A concept family's colour; an unknown family takes the surrounding text colour. */
export const familyColor = (family: string) => (isFamily(family) ? families[family].color : "currentColor");

export const layerSource = (id: string) => `/images/home/hero-${id}.webp`;
export const layerSourceSet = (id: string) =>
  `${replace(layerSource(id), ".webp", "-800.webp")} 800w, ${layerSource(id)} 1584w`;
export const LAYER_SIZES = "(min-width: 1024px) 70vw, 140vw";

/** Each element's cut-out (scripts/brand/render-hero-spots.mjs), boxed by its outline plus SPOT_PAD (% of the layer). */
export const spotSource = (id: string) => `/images/home/spot/${id}.webp`;
const SPOT_PAD = 0.6;
const toPercent = (value: number) => clamp(value, 0, 100);
export const spotBox = ({ shape }: HeroLabel): React.CSSProperties => {
  const [xValues, yValues] = [map(shape, 0), map(shape, 1)];
  const left = toPercent((min(xValues) ?? 0) - SPOT_PAD);
  const top = toPercent((min(yValues) ?? 0) - SPOT_PAD);
  const right = toPercent((max(xValues) ?? 100) + SPOT_PAD);
  const bottom = toPercent((max(yValues) ?? 100) + SPOT_PAD);
  return { left: `${left}%`, top: `${top}%`, width: `${right - left}%`, height: `${bottom - top}%` };
};

/** Box props every copy of a layer shares (art, spotlight, labels), so all take the same place and motion. */
export const layerBox = ({ id, depth }: HeroLayer, extraClassName = "") => {
  const style: CssVariableStyle = { "--d": depth };
  return {
    className: trim(`${heroArtStyles.layer({ layer: id })} ${extraClassName}`),
    "data-layer": id,
    style,
  };
};
