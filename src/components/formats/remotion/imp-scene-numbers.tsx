"use client";

import React from "react";
import { map } from "lodash-es";
import { ActionCaption, DRAWN_ACTION_VIEW, type SceneActionProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const INTEGER_GREEN = "#68B88A";

const LAYER_STROKE = { strokeWidth: "3" } as const;

const LAYER_NAME = { fontSize: "22", fontWeight: "bold" } as const;

/** The layers around ℕ from the outside in; a layer shows once the count of lit layers reaches `order`. */
const LAYERS = [
  {
    label: "realLayer",
    order: 4,
    box: {
      ...LAYER_STROKE,
      x: "40",
      y: "24",
      width: "780",
      height: "284",
      rx: "34",
      fill: "rgba(73,182,198,0.14)",
      stroke: STAGE_INK.teal,
    },
    name: { ...LAYER_NAME, x: "68", y: "60", fill: STAGE_INK.teal },
  },
  {
    label: "rationalLayer",
    order: 3,
    box: {
      ...LAYER_STROKE,
      x: "96",
      y: "76",
      width: "668",
      height: "214",
      rx: "28",
      fill: "rgba(235,193,99,0.14)",
      stroke: STAGE_INK.gold,
    },
    name: { ...LAYER_NAME, x: "124", y: "110", fill: STAGE_INK.gold },
  },
  {
    label: "integerLayer",
    order: 2,
    box: {
      ...LAYER_STROKE,
      x: "156",
      y: "128",
      width: "548",
      height: "144",
      rx: "22",
      fill: "rgba(104,184,138,0.16)",
      stroke: INTEGER_GREEN,
    },
    name: { ...LAYER_NAME, x: "184", y: "160", fill: INTEGER_GREEN },
  },
] as const;

type NumberLayer = (typeof LAYERS)[number];

const NATURAL = {
  box: {
    ...LAYER_STROKE,
    x: "220",
    y: "178",
    width: "420",
    height: "76",
    rx: "18",
    fill: "rgba(240,100,73,0.22)",
    stroke: STAGE_INK.coral,
  },
  name: { x: "430", y: "224", textAnchor: "middle", fill: "#FFFFFF", fontSize: "24", fontWeight: "bold" },
} as const;

const NESTED_CAPTION = { y: "344", fontSize: "20" } as const;

const FRAMES_PER_LAYER = 22;

/** Act 1: ℕ in the middle, then ℤ, ℚ and ℝ close around it. */
export function NestedNumbersAction({ frame, active, labels }: SceneActionProps) {
  const litLayers = Math.min(LAYERS.length + 1, Math.floor(frame / FRAMES_PER_LAYER) + 1);
  const createOuterLayer = ({ label, order, box, name }: NumberLayer) =>
    litLayers >= order ? (
      <React.Fragment key={label}>
        <Drawing.Rectangle {...box} />
        <Drawing.Text {...name}>{labels[label]}</Drawing.Text>
      </React.Fragment>
    ) : null;
  const outerLayers = map(LAYERS, createOuterLayer);
  return (
    <Drawing.Canvas viewBox={DRAWN_ACTION_VIEW} style={FULL_SIZE}>
      {outerLayers}
      <Drawing.Rectangle {...NATURAL.box} />
      <Drawing.Text {...NATURAL.name}>{labels.naturalLayer}</Drawing.Text>
      <ActionCaption {...NESTED_CAPTION} text={active.caption} />
    </Drawing.Canvas>
  );
}
