import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeDarmi } from "./people";
import { BUTTON_D, SIZE, type Plan } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * The order board on the counter: three lines (who asks, the item or code
 * in large type, what to do), a strip that drains while Bu Darmi waits, and
 * Bu Darmi herself with her basket. In front stands the Aman chest, shown
 * only while Mei tests a candidate rule.
 */

const WOOD = "#7a4a2a";
const BOARD = "#2f3a3a";

function makeChest(text: string, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { button: "aman" });
  const body = new THREE.Group();
  const chest = makeBlock(1, 0.3, BUTTON_D, { color: palette.sage, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1, 0.06, BUTTON_D + 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  lid.position.y = 0.3;
  body.add(chest, lid);
  const sign = label(text, { color: palette.paper, background: palette.sage, border: palette.ink, size: SIZE.button });
  const hit = hitBox(1, 1.1, BUTTON_D + 0.4);
  group.add(body, sign, hit);
  const life = { t: 9, hot: false };
  return {
    group,
    size: (w: number, signY: number) => {
      body.scale.x = w;
      hit.scale.x = w + 0.2;
      sign.position.y = signY;
    },
    bump: () => (life.t = 0),
    setHot: (on: boolean) => (life.hot = on),
    tick: (dt: number) => {
      life.t += dt;
      const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.12 * Math.exp(-life.t * 2);
      body.position.y += (hop + (life.hot ? 0.06 : 0) - body.position.y) * (1 - Math.exp(-dt * 14));
    },
  };
}

export function makeDesk(labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  const board = makeBlock(1, 1, 0.12, { color: BOARD, halftone: 0.3 }, 0.04);
  const frame = makeBlock(1, 0.14, 0.3, { color: WOOD, halftone: 0.4 }, 0.04);
  const track = makeBlock(1, 0.06, 0.04, { color: palette.inkSoft, halftone: 0.2 }, 0.01);
  track.position.set(0, 0.2, 0.08);
  const fill = makeBlock(1, 0.07, 0.05, { color: palette.gold, halftone: 0.2 }, 0.01);
  fill.position.set(0, 0.2, 0.09);
  const darmi = makeDarmi(palette);
  const styles = [
    { color: palette.paper, size: SIZE.sub },
    { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.big },
    { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.title },
  ];
  const lines = map(styles, (s) => label(" ", s));
  group.add(board, frame, track, fill, darmi, ...lines);
  const aman = makeChest(labels.amanSign, palette);
  const shown = ["", "", ""];
  const life = { width: 2 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    group.position.copy(plan.desk);
    board.scale.set(plan.deskW, plan.boardH, 1);
    frame.scale.x = plan.deskW + 0.1;
    life.width = plan.deskW - 0.4;
    track.scale.x = life.width;
    lines.forEach((l, i) => l.position.set(0, plan.lineY[i], 0.12));
    darmi.position.set(plan.deskW / 2 + 0.45, 0, 0.35);
    aman.group.position.copy(plan.aman);
    aman.size(plan.buttonW, plan.amanY);
    parent.add(group, aman.group);
    [group, aman.group].forEach((g) => scaleText(g, plan.k));
  };

  /** Lines bottom to top: what to do, the item or code, who asks. */
  const setText = (texts: string[]) =>
    texts.forEach((t, i) => {
      if (t === shown[i]) return;
      shown[i] = t;
      retext(lines[i], t, styles[i]);
    });

  /** Patience left (1 … 0), or null when nobody waits. */
  const setWait = (p: number | null) => {
    track.visible = fill.visible = p !== null;
    const q = Math.max(0.001, Math.min(1, p ?? 0));
    fill.scale.x = q * life.width;
    fill.position.x = (-life.width * (1 - q)) / 2;
    (fill.material as THREE.MeshStandardMaterial).color.set(q < 0.3 ? palette.soga : palette.gold);
  };

  const setAman = (on: boolean) => (aman.group.visible = on);

  const tick = (dt: number, elapsed: number) => {
    darmi.rotation.y = -0.4 + Math.sin(elapsed * 0.9) * 0.15;
    darmi.position.y = Math.abs(Math.sin(elapsed * 1.8)) * 0.02;
    aman.tick(dt);
  };

  return { group, aman, place, setText, setWait, setAman, tick };
}

export type Desk = ReturnType<typeof makeDesk>;
