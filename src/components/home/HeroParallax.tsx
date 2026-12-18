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
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeLabel, setActiveLabel] = useState<HeroLabel | null>(null);
  useHeroScrollFallback(stageRef);
  const layerArt = LAYERS.map((layer) => {
    const { id } = layer;
    return (
      <div key={id} {...layerBox(layer)}>
        <img
          src={layerSrc(id)}
          srcSet={layerSrcSet(id)}
          sizes={LAYER_SIZES}
          alt=""
          loading="eager"
          fetchPriority="high"
          className={s.art({ tone: id })}
        />
      </div>
    );
  });
  // Labels ride twin boxes above the art and its washes, moving exactly with their own layer.
  const layerLabels = LAYERS.map((layer) => (
    <div key={`${layer.id}-labels`} {...layerBox(layer)}>
      <HeroLabels layer={layer.id} active={activeLabel} onHover={setActiveLabel} />
    </div>
  ));
  return (
    <div ref={stageRef} className={s.stage()} aria-hidden="true">
      {layerArt}
      <div className={s.readingWash()} />
      <div className={s.floorFade()} />
      <HeroSpotlight active={activeLabel} />
      {layerLabels}
    </div>
  );
}
