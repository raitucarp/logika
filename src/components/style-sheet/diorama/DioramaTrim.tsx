import React from "react";
import { map } from "lodash-es";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DioramaBlock, type DioramaBlockProps } from "./DioramaBlock";

interface NamedBlock extends DioramaBlockProps {
  readonly key: string;
}

const { carvedWood } = DALUANG_MATERIALS;
const FRAME_DEPTH = 0.1;
const FRAME_Z = -3.04;

/** The timber that finishes the house: a frame round the door and a board along the eave of the lean-to. */
const TRIM_BLOCKS: readonly NamedBlock[] = [
  {
    key: "jamb-left",
    size: [0.08, 2.05, FRAME_DEPTH],
    position: [-2.09, 1.15, FRAME_Z],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "jamb-right",
    size: [0.08, 2.05, FRAME_DEPTH],
    position: [-1.11, 1.15, FRAME_Z],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "lintel",
    size: [1.14, 0.1, FRAME_DEPTH],
    position: [-1.6, 2.17, FRAME_Z],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
  {
    key: "eave-board",
    size: [4.8, 0.14, 0.05],
    position: [-1, 2.34, -1.4],
    texture: "papan-kayu-aus",
    look: carvedWood,
  },
  {
    key: "eave-beam",
    size: [2.1, 0.1, 0.1],
    position: [-0.32, 2.28, -1.47],
    texture: "kayu-jati-serat",
    look: carvedWood,
  },
];

const renderBlock = ({ key, ...block }: NamedBlock) => <DioramaBlock key={key} {...block} />;
const BLOCKS = map(TRIM_BLOCKS, renderBlock);

/** Door frame and eave timber of the kampung house. */
export const DioramaTrim = () => <>{BLOCKS}</>;
