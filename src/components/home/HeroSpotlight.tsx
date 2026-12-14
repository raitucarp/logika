import React from "react";
import { heroArt as s, heroSpot } from "./HomeHero.styles";
import { familyColor, LAYER_SIZES, LAYERS, layerBox, layerSrc, layerSrcSet, type HeroLabel } from "./heroLayers";

/**
 * While a concept label is hovered, a veil dims the panorama and a second copy of that label's
 * layer, clipped to the element and ringed in its family colour, lifts the element above it.
 * The copies stay mounted, so their idle sway and scroll travel never fall out of step with the art.
 */
export function HeroSpotlight({ active }: { active: HeroLabel | null }) {
  return (
    <>
      <div className={heroSpot.veil({ on: Boolean(active) })} />
      {LAYERS.map((layer) => {
        const lit = active?.layer === layer.id ? active : null;
        const [l, t, r, b] = lit?.box ?? [50, 50, 50, 50];
        return (
          <div
            key={`${layer.id}-spot`}
            {...layerBox(layer, heroSpot.glow({ on: Boolean(lit) }))}
            style={{ ...layerBox(layer).style, "--family": familyColor(lit?.family ?? "") } as React.CSSProperties}
          >
            <img
              src={layerSrc(layer.id)}
              srcSet={layerSrcSet(layer.id)}
              sizes={LAYER_SIZES}
              alt=""
              className={`${s.art({ tone: layer.id === "sky" ? "sky" : "lit" })} ${heroSpot.cut()}`}
              style={{ clipPath: `inset(${t}% ${100 - r}% ${100 - b}% ${l}% round 1.25rem)` }}
            />
          </div>
        );
      })}
    </>
  );
}
