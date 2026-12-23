import React, { useMemo } from "react";
import { map } from "lodash-es";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DioramaBlock, type DioramaBlockProps } from "@/components/style-sheet/diorama/DioramaBlock";
import { DIORAMA_LAYOUT, spanMiddle, spanWidth, type HarbourLayout } from "./harbour-layout";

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
/** Ink ripples on the wash, pale as the page, the strokes a hand would add to show the water moves. */
const RIPPLE_LOOK = { color: "#d9e2da", roughness: 0.9, metalness: 0 };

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

/** Where each ripple lies on the water and how long it is; they gather near the pier and the boat. */
const RIPPLE_SPOTS: readonly RippleSpot[] = [
  { at: [-3.5, 2.0], length: 0.38, turn: 0.12 },
  { at: [-3.3, 2.12], length: 0.22, turn: -0.08 },
  { at: [-0.3, 2.62], length: 0.55, turn: 0.05 },
  { at: [-0.05, 2.74], length: 0.24, turn: -0.15 },
  { at: [1.9, 2.15], length: 0.3, turn: 0.18 },
  { at: [3.0, 2.82], length: 0.62, turn: -0.06 },
  { at: [3.25, 2.95], length: 0.2, turn: 0.1 },
];

interface RippleSpot {
  readonly at: readonly [number, number];
  readonly length: number;
  /** A ripple runs with the current, never quite parallel to the next. */
  readonly turn: number;
}

/** On a wider harbour the ripples spread out with the water, so it never looks emptier. */
function ripplesOf({ ground }: HarbourLayout): NamedBlock[] {
  const stretch = spanWidth(ground) / spanWidth(DIORAMA_LAYOUT.ground);
  const middle = spanMiddle(ground);
  const createRipple = ({ at: [x, z], length, turn }: RippleSpot, index: number): NamedBlock => ({
    key: `ripple-${index}`,
    size: [length, 0.01, 0.03],
    position: [middle + x * stretch, -0.375, z],
    rotation: [0, turn, 0],
    look: RIPPLE_LOOK,
  });
  return map(RIPPLE_SPOTS, createRipple);
}

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;

interface HarbourGroundProps {
  readonly layout?: HarbourLayout;
}

/** The shore, the quay wall and the sea the boats come in on. */
export const HarbourGround = ({ layout = DIORAMA_LAYOUT }: HarbourGroundProps) => {
  const ground = useMemo(() => map(groundBlocksOf(layout), renderBlock), [layout]);
  const ripples = useMemo(() => map(ripplesOf(layout), renderBlock), [layout]);
  return (
    <>
      {ground}
      {ripples}
    </>
  );
};
