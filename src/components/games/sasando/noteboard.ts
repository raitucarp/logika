import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { setText, sizedLabel } from "./ruler-rows";

/**
 * Ita's note board, a lontar-leaf slate on two legs beside the frame (above
 * it on tall canvases): the tolerance, the gate, the pegs, the strikes and
 * whatever string the pointer rests on, one short line each, left-aligned.
 */

const SLATE = "#e9d9b0";

export function makeNoteboard(plan: Plan, palette: GamePalette) {
  const { legend, rowY, isTall } = plan;
  const group = new THREE.Group();
  const bottomY = rowY(legend.top - legend.height);
  const slate = makeBlock(legend.width, rowY(legend.height), 0.08, { color: SLATE, halftone: 0.3 }, 0.05);
  slate.position.set(legend.x0 + legend.width / 2, bottomY, -0.04);
  const createLeg = (index: number) => {
    const leg = makeBlock(0.07, bottomY, 0.07, { color: "#7b4a2c", halftone: 0.3 }, 0.02);
    leg.position.set(legend.x0 + (index === 0 ? 0.25 : legend.width - 0.25), 0, -0.06);
    return leg;
  };
  const legs = times(2, createLeg);
  const style = { color: palette.ink, size: SIZE.legend };
  const rows = Math.max(1, Math.round((legend.height - 0.3) / legend.lineHeight));
  const createLine = (index: number) => {
    const sprite = sizedLabel("", style, plan.textScale);
    sprite.position.set(legend.x0 + 0.25, rowY(legend.top - 0.15 - legend.lineHeight * (index + 0.5)), 0.06);
    return sprite;
  };
  const lines = times(rows, createLine);
  addAll(group, slate, ...(isTall ? [] : legs), ...lines);

  const set = (texts: string[]) => {
    const writeNoteLine = (line: THREE.Sprite, index: number) => {
      const { position, scale } = line;
      setText(line, texts[index] ?? "", style);
      position.x = legend.x0 + 0.25 + scale.x / 2;
    };
    return lines.forEach(writeNoteLine);
  };

  return { group, set };
}

export type Noteboard = ReturnType<typeof makeNoteboard>;
