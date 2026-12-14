import React, { useState } from "react";
import { heroSpot } from "./HomeHero.styles";
import { familyColor, heroLabels, LAYERS, layerBox, spotBox, spotSrc, type HeroLabel } from "./heroLayers";

/**
 * While a concept label is hovered, a veil dims the panorama and that element's own cut-out, glowing in
 * its family colour, sits above it. The cut-outs ride twin layer boxes, so their idle sway and scroll
 * travel match the art; they load on the first hover, then stay so each fades out as well as in.
 */
export function HeroSpotlight({ active }: { active: HeroLabel | null }) {
  const [armed, setArmed] = useState(false);
  if (active && !armed) setArmed(true);
  return (
    <>
      <div className={heroSpot.veil({ on: Boolean(active) })} />
      {armed &&
        LAYERS.map((layer) => (
          <div key={`${layer.id}-spot`} {...layerBox(layer)}>
            {heroLabels
              .filter((label) => label.layer === layer.id)
              .map((label) => (
                <img
                  key={label.id}
                  src={spotSrc(label.id)}
                  alt=""
                  decoding="async"
                  className={heroSpot.sprite({ on: active?.id === label.id })}
                  style={{ ...spotBox(label), "--family": familyColor(label.family) } as React.CSSProperties}
                />
              ))}
          </div>
        ))}
    </>
  );
}
