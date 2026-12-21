import React, { useState } from "react";
import { DECORATIVE_ALT } from "@/components/ui/attributes";
import type { CssVariableStyle } from "@/lib/css-variables";
import { heroSpot } from "./HomeHero.styles";
import {
  familyColor,
  heroLabels,
  LAYERS,
  layerBox,
  spotBox,
  spotSource,
  type HeroLabel,
  type HeroLayer,
} from "./heroLayers";
import { filter, map } from "lodash-es";

const CUT_OUT_DECODING = "async";

interface SpotlightProps {
  readonly active: HeroLabel | null;
}

type LayerSpotsProps = SpotlightProps & { readonly layer: HeroLayer };

/** The cut-outs of one layer's elements, the hovered one lit. */
function LayerSpots({ layer, active }: LayerSpotsProps) {
  const isLabelOnLayer = ({ layer: labelLayer }: HeroLabel) => labelLayer === layer.id;
  const renderSpotSprite = (label: HeroLabel) => {
    const { id, family } = label;
    const spriteStyle: CssVariableStyle = { ...spotBox(label), "--family": familyColor(family) };
    const isLit = active?.id === id;
    return (
      <img
        key={id}
        src={spotSource(id)}
        alt={DECORATIVE_ALT}
        decoding={CUT_OUT_DECODING}
        className={heroSpot.sprite({ on: isLit })}
        style={spriteStyle}
      />
    );
  };
  const spotSprites = map(filter(heroLabels, isLabelOnLayer), renderSpotSprite);
  return <div {...layerBox(layer)}>{spotSprites}</div>;
}

interface VeilProps {
  readonly isVeiled: boolean;
}

/** Dims the panorama while a label is hovered. */
function SpotlightVeil({ isVeiled }: VeilProps) {
  return <div className={heroSpot.veil({ on: isVeiled })} />;
}

/**
 * While a concept label is hovered, a veil dims the panorama and that element's own cut-out, glowing in
 * its family colour, sits above it. The cut-outs ride twin layer boxes, so their idle sway and scroll
 * travel match the art; they load on the first hover, then stay so each fades out as well as in.
 */
export function HeroSpotlight({ active }: SpotlightProps) {
  const [hasBeenHovered, setHasBeenHovered] = useState(false);
  if (active && !hasBeenHovered) setHasBeenHovered(true);
  const isVeiled = Boolean(active);
  const renderLayer = (layer: HeroLayer) => <LayerSpots key={layer.id} layer={layer} active={active} />;
  const layerSpots = hasBeenHovered ? map(LAYERS, renderLayer) : null;
  return (
    <>
      <SpotlightVeil isVeiled={isVeiled} />
      {layerSpots}
    </>
  );
}
