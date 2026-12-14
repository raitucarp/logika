import type React from "react";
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
  /** The element's extent in % of the layer art: left, top, right, bottom. */
  box: number[];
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

/** Box props every copy of a layer shares (art, spotlight, labels), so all take the same place and motion. */
export const layerBox = (layer: HeroLayer, extra = "") => ({
  className: `${s.layer({ layer: layer.id })} ${extra}`.trim(),
  "data-layer": layer.id,
  style: { "--d": layer.depth } as React.CSSProperties,
});
