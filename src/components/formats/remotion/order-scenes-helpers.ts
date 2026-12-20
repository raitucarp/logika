import { map } from "lodash-es";
import { TONE_HEX, type SceneArrow } from "./prop-scene-kit-parts";

export const at = (x: string, y: string, progress: number, tone?: SceneArrow["tone"]): SceneArrow => ({
  x,
  y,
  progress,
  tone,
});

export const loops = (ids: string[], progress: number, tone: SceneArrow["tone"] = "teal") => {
  const createLoop = (id: string) => at(id, id, progress, tone);
  return map(ids, createLoop);
};

export const TAXONOMY_SCENE_TAXONOMY_PANEL = { y: 40, width: 240 } as const;

export const STRICT_SCENE = {
  strictMap: { uniqueIdentifier: "ord-strict", x: 60, y: 30, width: 270, stampTone: "coral" },
  looseMap: { uniqueIdentifier: "ord-loose", x: 550, y: 30, width: 270, stampTone: "teal" },
  addArrow: {
    d: "M-70 0 H62 M52 -9 L66 0 L52 9",
    stroke: TONE_HEX.teal,
    strokeWidth: "3.5",
    fill: "none",
    strokeLinecap: "round",
  },
  addText: { y: -16, textAnchor: "middle", fill: TONE_HEX.teal, fontSize: "19", fontWeight: "bold" },
  removeArrow: {
    d: "M70 0 H-62 M-52 -9 L-66 0 L-52 9",
    stroke: TONE_HEX.coral,
    strokeWidth: "3.5",
    fill: "none",
    strokeLinecap: "round",
  },
  removeText: { y: 30, textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "19", fontWeight: "bold" },
} as const;
