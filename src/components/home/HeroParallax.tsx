"use client";

import React, { useRef, useState } from "react";
import { DECORATIVE_ALT, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { HeroLabels } from "./HeroLabels";
import { HeroSpotlight } from "./HeroSpotlight";
import { heroArt as heroArtStyles } from "./HomeHero.styles";
import {
  LAYER_SIZES,
  LAYERS,
  layerBox,
  layerSource,
  layerSourceSet,
  type HeroLabel,
  type HeroLayer,
} from "./heroLayers";
import { useHeroScrollFallback } from "./useHeroScrollFallback";

/** The panorama is the first thing on the page, so its pictures load before anything else. */
const FIRST_SCREEN_IMAGE = { loading: "eager", fetchPriority: "high" } as const;

interface LayerArtProps {
  readonly layer: HeroLayer;
}

function LayerArt({ layer }: LayerArtProps) {
  const { id } = layer;
  return (
    <div {...layerBox(layer)}>
      <img
        src={layerSource(id)}
        srcSet={layerSourceSet(id)}
        sizes={LAYER_SIZES}
        alt={DECORATIVE_ALT}
        {...FIRST_SCREEN_IMAGE}
        className={heroArtStyles.art({ tone: id })}
      />
    </div>
  );
}

const renderLayer = (layer: HeroLayer) => <LayerArt key={layer.id} layer={layer} />;

/** A Nusantara panorama in five cut-out layers, each element named by a small pointer label;
 * CSS scroll timelines move them apart (see globals.css), with a small script standing in where
 * the browser has none. Hovering a label spotlights the element it names. */
export function HeroParallax() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeLabel, setActiveLabel] = useState<HeroLabel | null>(null);
  useHeroScrollFallback(stageRef);
  const layerArt = LAYERS.map(renderLayer);
  const renderLayerLabel = (layer: HeroLayer) => (
    <div key={layer.id} {...layerBox(layer)}>
      <HeroLabels layer={layer.id} active={activeLabel} onHover={setActiveLabel} />
    </div>
  );
  // Labels ride twin boxes above the art and its washes, moving exactly with their own layer.
  const layerLabels = LAYERS.map(renderLayerLabel);
  return (
    <div ref={stageRef} className={heroArtStyles.stage()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      {layerArt}
      <div className={heroArtStyles.readingWash()} />
      <div className={heroArtStyles.floorFade()} />
      <HeroSpotlight active={activeLabel} />
      {layerLabels}
    </div>
  );
}
