import React, { useMemo } from "react";
import { map } from "lodash-es";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DioramaBlock, type DioramaBlockProps, type Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { DIORAMA_LAYOUT, spanMiddle, spanWidth, type HarbourLayout } from "./harbour-layout";
import { HarbourWater } from "./HarbourWater";

export interface NamedBlock extends DioramaBlockProps {
  readonly key: string;
}

const { earth, riverStone, soil } = DALUANG_MATERIALS;
/** Darkens the cut under the shore, so the harbour stands on a dark band instead of melting into the sand. */
const DEEP_EARTH = "#6e5442";
/**
 * Painted water, not glass: a flat nila wash, a little lighter than the deep cut below it, as harbour water is drawn
 * on a page. A see-through, glossy sea would mirror the sky and lose the ink.
 */
const WATER_LOOK = { color: "#2f6478", roughness: 0.32, metalness: 0 };
const DEEP_WATER_LOOK = { color: DALUANG_COLORS.nila, roughness: 0.6, metalness: 0 };

/**
 * The harbour's ground, in metres: a shore of beach sand at the back on a cut of earth, an andesite quay wall along
 * its edge, and the sea in front, its surface just below the quay so the pier stands clear of it.
 */
function groundBlocksOf({ ground }: HarbourLayout): NamedBlock[] {
  const width = spanWidth(ground);
  const x = spanMiddle(ground);
  return [
    {
      key: "cut",
      size: [width, 0.5, 2.6],
      position: [x, -0.45, -1.9],
      family: "tanah-kampung",
      tint: DEEP_EARTH,
      look: soil,
    },
    { key: "shore", size: [width, 0.2, 2.6], position: [x, -0.1, -1.9], texture: "pasir-pantai", look: earth },
    { key: "quay", size: [width, 0.75, 0.32], position: [x, -0.33, -0.66], texture: "batu-andesit", look: riverStone },
    { key: "sea", size: [width, 0.12, 3.5], position: [x, -0.44, 1.25], look: WATER_LOOK },
    { key: "deep", size: [width, 0.32, 3.5], position: [x, -0.66, 1.25], look: DEEP_WATER_LOOK },
  ];
}

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;

interface HarbourGroundProps {
  readonly layout?: HarbourLayout;
  /** Lanterns hanging over the water, which shine in it at night. */
  readonly lanterns?: readonly Place[];
}

const NO_LANTERNS: readonly Place[] = [];

/** The shore, the quay wall and the sea the boats come in on, its surface moving with waves and ink ripples. */
export const HarbourGround = ({ layout = DIORAMA_LAYOUT, lanterns = NO_LANTERNS }: HarbourGroundProps) => {
  const ground = useMemo(() => map(groundBlocksOf(layout), renderBlock), [layout]);
  return (
    <>
      {ground}
      <HarbourWater layout={layout} lanterns={lanterns} />
    </>
  );
};
