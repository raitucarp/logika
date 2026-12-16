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
  const { legend: L } = plan;
  const group = new THREE.Group();
  const bottomY = plan.rowY(L.top - L.h);
  const slate = makeBlock(L.w, plan.rowY(L.h), 0.08, { color: SLATE, halftone: 0.3 }, 0.05);
  slate.position.set(L.x0 + L.w / 2, bottomY, -0.04);
  const legs = times(2, (i) => {
    const leg = makeBlock(0.07, bottomY, 0.07, { color: "#7b4a2c", halftone: 0.3 }, 0.02);
    leg.position.set(L.x0 + (i === 0 ? 0.25 : L.w - 0.25), 0, -0.06);
    return leg;
  });
  const style = { color: palette.ink, size: SIZE.legend };
  const rows = Math.max(1, Math.round((L.h - 0.3) / L.lh));
  const lines = times(rows, (i) => {
    const s = sizedLabel("", style, plan.k);
    s.position.set(L.x0 + 0.25, plan.rowY(L.top - 0.15 - L.lh * (i + 0.5)), 0.06);
    return s;
  });
  addAll(group, slate, ...(plan.tall ? [] : legs), ...lines);

  const set = (texts: string[]) =>
    lines.forEach((s, i) => {
      setText(s, texts[i] ?? "", style);
      s.position.x = L.x0 + 0.25 + s.scale.x / 2;
    });

  return { group, set };
}

export type Noteboard = ReturnType<typeof makeNoteboard>;
