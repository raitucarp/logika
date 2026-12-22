import React from "react";
import { map } from "lodash-es";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DioramaBlock, type DioramaBlockProps } from "./DioramaBlock";

interface NamedBlock extends DioramaBlockProps {
  readonly key: string;
}

const { carvedWood, earth, glazedTile, riverStone, soil } = DALUANG_MATERIALS;
/** Darkens the cut of earth under the yard, so the diorama stands on a dark band instead of melting into the yard. */
const DEEP_EARTH = "#6e5442";
/**
 * The corner of a kampung kota house, in metres: a yard of worn concrete with a bed of kampung earth for the banana, a
 * terrace of tegel kunci, mismatched brick footings, a carved teak door, painted shutters, a weathered bench, and
 * river stepping stones, all on a cut of kampung earth.
 */
const HOUSE_BLOCKS: readonly NamedBlock[] = [
  {
    key: "soil",
    size: [7, 0.4, 7],
    position: [0, -0.5, 0],
    family: "tanah-kampung",
    tint: DEEP_EARTH,
    look: soil,
  },
  { key: "yard", size: [7, 0.3, 7], position: [0, -0.15, 0], family: "beton", look: earth },
  {
    key: "banana-bed",
    size: [1.6, 0.05, 1.5],
    position: [2.5, 0.025, 0.3],
    family: "tanah-kampung",
    look: earth,
  },
  { key: "terrace", size: [3.8, 0.12, 3], position: [-1.3, 0.06, -1.6], texture: "tegel-kunci", look: glazedTile },
  { key: "back-footing", size: [4.4, 0.7, 0.2], position: [-1.1, 0.35, -3.2], texture: "bata-2", look: earth },
  { key: "side-footing", size: [0.2, 0.7, 3.4], position: [-3.3, 0.35, -1.6], texture: "bata-1", look: earth },
  { key: "door", size: [0.9, 1.95, 0.06], position: [-1.6, 1.1, -3.06], texture: "jati-ukir-2", look: carvedWood },
  {
    key: "shutters",
    size: [0.05, 0.85, 1.1],
    position: [-3.17, 1.55, -0.9],
    texture: "papan-cat-1",
    look: carvedWood,
  },
  {
    key: "post-left",
    size: [0.12, 2.21, 0.12],
    position: [-1.2, 1.23, -1.45],
    rotation: [0.02, 0, 0.035],
    texture: "jati-1",
    look: carvedWood,
  },
  {
    key: "post-right",
    size: [0.12, 2.21, 0.12],
    position: [0.55, 1.23, -1.45],
    rotation: [-0.015, 0, -0.025],
    texture: "jati-1",
    look: carvedWood,
  },
  {
    key: "bench-seat",
    size: [1.3, 0.07, 0.38],
    position: [-0.25, 0.5, -2.85],
    texture: "jati-2",
    look: carvedWood,
  },
  {
    key: "bench-leg-left",
    size: [0.06, 0.38, 0.32],
    position: [-0.8, 0.31, -2.85],
    texture: "jati-2",
    look: carvedWood,
  },
  {
    key: "bench-leg-right",
    size: [0.06, 0.38, 0.32],
    position: [0.3, 0.31, -2.85],
    texture: "jati-2",
    look: carvedWood,
  },
  {
    key: "stone-near",
    size: [0.55, 0.08, 0.45],
    position: [1.3, 0.04, 0.6],
    rotation: [0, 0.3, 0],
    family: "batu-sungai",
    look: riverStone,
  },
  {
    key: "stone-middle",
    size: [0.5, 0.08, 0.5],
    position: [1.9, 0.04, 1.5],
    rotation: [0, -0.4, 0],
    family: "batu-sungai",
    look: riverStone,
  },
  {
    key: "stone-far",
    size: [0.6, 0.08, 0.42],
    position: [2.4, 0.04, 2.5],
    rotation: [0, 0.2, 0],
    family: "batu-sungai",
    look: riverStone,
  },
];

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const BLOCKS = map(HOUSE_BLOCKS, renderBlock);

/** The built part of the diorama: ground, terrace, walls, roof and the wooden things under it. */
export const DioramaHouse = () => <>{BLOCKS}</>;
