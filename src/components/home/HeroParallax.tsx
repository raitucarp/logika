"use client";

import React, { useRef, useState } from "react";
import { HeroLabels } from "./HeroLabels";
import { HeroSpotlight } from "./HeroSpotlight";
import { heroArt as s } from "./HomeHero.styles";
import { LAYER_SIZES, LAYERS, layerBox, layerSrc, layerSrcSet, type HeroLabel } from "./heroLayers";
import { useHeroScrollFallback } from "./useHeroScrollFallback";

/** A Nusantara panorama in five cut-out layers, each element named by a small pointer label;
 * CSS scroll timelines move them apart (see globals.css), with a small script standing in where
 * the browser has none. Hovering a label spotlights the element it names. */
export function HeroParallax() {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<HeroLabel | null>(null);
  useHeroScrollFallback(stage);
  return (
    <div ref={stage} className={s.stage()} aria-hidden="true">
      {LAYERS.map((layer) => (
        <div key={layer.id} {...layerBox(layer)}>
          <img
            src={layerSrc(layer.id)}
            srcSet={layerSrcSet(layer.id)}
            sizes={LAYER_SIZES}
            alt=""
            loading="eager"
            fetchPriority="high"
            className={s.art({ tone: layer.id })}
          />
        </div>
      ))}
      <div className={s.readingWash()} />
      <div className={s.floorFade()} />
      <HeroSpotlight active={active} />
      {/* Labels ride twin boxes above the art and its washes, moving exactly with their own layer. */}
      {LAYERS.map((layer) => (
        <div key={`${layer.id}-labels`} {...layerBox(layer)}>
          <HeroLabels layer={layer.id} active={active} onHover={setActive} />
        </div>
      ))}
    </div>
  );
}
