"use client";

import React, { useRef, useState } from "react";
import { DECORATIVE_ALT } from "@/components/ui/attributes";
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
import { map } from "lodash-es";
import heroCopy from "@/data/copy/home-hero.json";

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

interface LayerLabelBoxProps {
  readonly layer: HeroLayer;
  readonly active: HeroLabel | null;
  readonly onHover: (label: HeroLabel | null) => void;
}

/** One layer's pointer labels, in a twin box that moves exactly with that layer. */
function LayerLabelBox({ layer, active, onHover }: LayerLabelBoxProps) {
  return (
    <div {...layerBox(layer)}>
      <HeroLabels layer={layer.id} active={active} onHover={onHover} />
    </div>
  );
}

/** The washes that keep the headline readable over the art and fade the panorama into the page. */
function ReadingWashes() {
  return (
    <>
      <div className={heroArtStyles.readingWash()} />
      <div className={heroArtStyles.floorFade()} />
    </>
  );
}

/** The five layers read as one picture: screen readers hear the whole scene once, not its cut-out parts. */
const PICTURE_ROLE = "img";
const { sceneAlt } = heroCopy;

interface ParallaxStageProps {
  readonly stageRef: React.RefObject<HTMLDivElement | null>;
  readonly children: React.ReactNode;
}

function ParallaxStage({ stageRef, children }: ParallaxStageProps) {
  return (
    <div ref={stageRef} className={heroArtStyles.stage()} role={PICTURE_ROLE} aria-label={sceneAlt} title={sceneAlt}>
      {children}
    </div>
  );
}

/** A Nusantara panorama in five cut-out layers, each element named by a small pointer label;
 * CSS scroll timelines move them apart (see globals.css), with a small script standing in where
 * the browser has none. Hovering a label spotlights the element it names. */
export function HeroParallax() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeLabel, setActiveLabel] = useState<HeroLabel | null>(null);
  useHeroScrollFallback(stageRef);
  const layerArt = map(LAYERS, renderLayer);
  const renderLayerLabel = (layer: HeroLayer) => (
    <LayerLabelBox key={layer.id} layer={layer} active={activeLabel} onHover={setActiveLabel} />
  );
  // Labels ride twin boxes above the art and its washes, moving exactly with their own layer.
  const layerLabels = map(LAYERS, renderLayerLabel);
  return (
    <ParallaxStage stageRef={stageRef}>
      {layerArt}
      <ReadingWashes />
      <HeroSpotlight active={activeLabel} />
      {layerLabels}
    </ParallaxStage>
  );
}
