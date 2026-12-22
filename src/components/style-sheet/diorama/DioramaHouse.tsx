import React from "react";
import { map } from "lodash-es";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DioramaBlock, type DioramaBlockProps } from "./DioramaBlock";

interface NamedBlock extends DioramaBlockProps {
  readonly key: string;
}

const { carvedWood, earth, glazedTile, riverStone, soil } = DALUANG_MATERIALS;
/**
 * The banana bed is sand darkened to garden earth: a tint multiplies, so it can darken a pale texture but cannot calm
 * a vivid one such as the red tanah-rumput.
 */
const DARK_EARTH = "#5a4536";

/**
 * The corner of a kampung kota house, in metres: a yard of patterned concrete with a bed of earth for the banana, a
 * terrace of tegel kunci, brick footings, a carved teak door and wooden shutters, a bench, and stepping stones.
 */
const HOUSE_BLOCKS: readonly NamedBlock[] = [
  { key: "soil", size: [7, 0.4, 7], position: [0, -0.5, 0], look: soil },
  { key: "yard", size: [7, 0.3, 7], position: [0, -0.15, 0], texture: "beton-anyam", look: earth },
  {
    key: "banana-bed",
    size: [1.6, 0.05, 1.5],
    position: [2.2, 0.025, -2.1],
    texture: "pasir-pantai",
    tint: DARK_EARTH,
    look: earth,
  },
  { key: "terrace", size: [3.8, 0.12, 3], position: [-1.3, 0.06, -1.6], texture: "tegel-kunci", look: glazedTile },
  { key: "back-footing", size: [4.4, 0.7, 0.2], position: [-1.1, 0.35, -3.2], texture: "bata-terakota", look: earth },
  { key: "side-footing", size: [0.2, 0.7, 3.4], position: [-3.3, 0.35, -1.6], texture: "bata-terakota", look: earth },
  { key: "door", size: [0.9, 1.95, 0.06], position: [-1.6, 1.1, -3.06], texture: "kayu-jati-ukir", look: carvedWood },
  {
    key: "shutters",
    size: [0.05, 0.85, 1.1],
    position: [-3.17, 1.55, -0.9],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "post-left",
    size: [0.12, 2.21, 0.12],
    position: [-1.2, 1.23, -1.45],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "post-right",
    size: [0.12, 2.21, 0.12],
    position: [0.55, 1.23, -1.45],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "bench-seat",
    size: [1.3, 0.07, 0.38],
    position: [-0.25, 0.5, -2.85],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "bench-leg-left",
    size: [0.06, 0.38, 0.32],
    position: [-0.8, 0.31, -2.85],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "bench-leg-right",
    size: [0.06, 0.38, 0.32],
    position: [0.3, 0.31, -2.85],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "stone-near",
    size: [0.55, 0.08, 0.45],
    position: [1.3, 0.04, 0.6],
    rotation: [0, 0.3, 0],
    texture: "batu-sungai",
    look: riverStone,
  },
  {
    key: "stone-middle",
    size: [0.5, 0.08, 0.5],
    position: [1.9, 0.04, 1.5],
    rotation: [0, -0.4, 0],
    texture: "batu-sungai",
    look: riverStone,
  },
  {
    key: "stone-far",
    size: [0.6, 0.08, 0.42],
    position: [2.4, 0.04, 2.5],
    rotation: [0, 0.2, 0],
    texture: "batu-sungai",
    look: riverStone,
  },
];

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const BLOCKS = map(HOUSE_BLOCKS, renderBlock);

/** The built part of the diorama: ground, terrace, walls, roof and the wooden things under it. */
export const DioramaHouse = () => <>{BLOCKS}</>;
