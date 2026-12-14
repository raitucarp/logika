import type React from "react";
import { map, max, min } from "lodash-es";
import heroCopy from "@/data/copy/home-hero.json";
import { heroArt as s } from "./HomeHero.styles";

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

export const heroLabels = heroCopy.labels as HeroLabel[];
type Family = keyof typeof heroCopy.families;
export const familyColor = (family: string) => heroCopy.families[family as Family]?.color ?? "currentColor";

export const layerSrc = (id: string) => `/images/home/hero-${id}.webp`;
export const layerSrcSet = (id: string) => `${layerSrc(id).replace(".webp", "-800.webp")} 800w, ${layerSrc(id)} 1584w`;
export const LAYER_SIZES = "(min-width: 1024px) 70vw, 140vw";

/** Each element's cut-out (scripts/brand/render-hero-spots.mjs), boxed by its outline plus SPOT_PAD (% of the layer). */
export const spotSrc = (id: string) => `/images/home/spot/${id}.webp`;
const SPOT_PAD = 0.6;
const pct = (v: number) => Math.min(100, Math.max(0, v));
export const spotBox = ({ shape }: HeroLabel): React.CSSProperties => {
  const [xs, ys] = [map(shape, 0), map(shape, 1)];
  const [l, t] = [pct((min(xs) ?? 0) - SPOT_PAD), pct((min(ys) ?? 0) - SPOT_PAD)];
  const [r, b] = [pct((max(xs) ?? 100) + SPOT_PAD), pct((max(ys) ?? 100) + SPOT_PAD)];
  return { left: `${l}%`, top: `${t}%`, width: `${r - l}%`, height: `${b - t}%` };
};

/** Box props every copy of a layer shares (art, spotlight, labels), so all take the same place and motion. */
export const layerBox = (layer: HeroLayer, extra = "") => ({
  className: `${s.layer({ layer: layer.id })} ${extra}`.trim(),
  "data-layer": layer.id,
  style: { "--d": layer.depth } as React.CSSProperties,
});
