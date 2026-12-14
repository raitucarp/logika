import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeAman } from "./people";
import { BUTTON_D, SIZE, type Plan } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * Aman Sabri's board: a low lectern carrying the call (title, short rule,
 * sizes of the two rows) and the bar of the chant as a filling strip that
 * pulses on every beat; Aman Sabri kneels behind it. In front stand the two
 * big buttons: Tolak (refuse an impossible contract) and Tepuk (clap now).
 */

const WOOD = "#8a5a36";

function makeButton(text: string, color: string, palette: GamePalette, pick: Record<string, unknown>) {
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const chest = makeBlock(1, 0.3, BUTTON_D, { color, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1, 0.07, BUTTON_D + 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  lid.position.y = 0.31;
  body.add(chest, lid);
  const sign = label(text, { color: palette.paper, background: color, border: palette.ink, size: SIZE.button });
  const hit = hitBox(1, 1.2, BUTTON_D + 0.4);
  group.add(body, sign, hit);
  const life = { t: 9, hot: false };
  return {
    group,
    /** Width of the chest (and of its hit volume) and height of the sign. */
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

export function makeBoard(labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  const table = makeBlock(1, 0.36, 0.9, { color: WOOD, halftone: 0.4 }, 0.08);
  const track = makeBlock(1, 0.06, 0.16, { color: palette.paperDeep, halftone: 0.2 }, 0.03);
  track.position.set(0, 0.38, 0.28);
  const fill = makeBlock(1, 0.07, 0.17, { color: palette.gold, halftone: 0.2 }, 0.03);
  fill.position.set(0, 0.39, 0.28);
  const aman = makeAman(palette);
  aman.position.set(0, 0, -0.85);
  const styles = [
    { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.title },
    { color: palette.ink, background: palette.paper, border: palette.nila, size: SIZE.line },
    { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.line },
  ];
  const lines = map(styles, (s) => label(" ", s));
  group.add(table, track, fill, aman, ...lines);
  const tolak = makeButton(labels.tolakSign, palette.soga, palette, { button: "tolak" });
  const tepuk = makeButton(labels.tepukSign, palette.sage, palette, { button: "tepuk" });
  const shown = ["", "", ""];
  const life = { pulse: 0, width: 2.6 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    group.position.copy(plan.board);
    table.scale.x = plan.boardW;
    life.width = plan.boardW - 0.5;
    track.scale.x = life.width;
    lines.forEach((l, i) => l.position.set(0, plan.lineY[i], 0.1));
    aman.position.x = -plan.boardW / 2 + 0.35;
    tolak.group.position.copy(plan.tolak);
    tepuk.group.position.copy(plan.tepuk);
    [tolak, tepuk].forEach((b) => b.size(plan.buttonW, plan.signY));
    parent.add(group, tolak.group, tepuk.group);
    scaleText(group, plan.k);
    scaleText(tolak.group, plan.k);
    scaleText(tepuk.group, plan.k);
  };

  const setText = (texts: string[]) =>
    texts.forEach((t, i) => {
      if (t === shown[i]) return;
      shown[i] = t;
      retext(lines[i], t, styles[i]);
    });

  /** Bar progress (0…1); `beat` pulses the strip and Aman Sabri. */
  const setBar = (p: number, beat: boolean) => {
    fill.scale.x = Math.max(0.001, Math.min(1, p)) * life.width;
    fill.position.x = (-life.width * (1 - Math.min(1, p))) / 2;
    if (beat) life.pulse = 1;
  };

  const tick = (dt: number, elapsed: number) => {
    life.pulse = Math.max(0, life.pulse - dt * 3);
    fill.scale.y = 1 + life.pulse * 1.5;
    aman.rotation.y = 0.5 + Math.sin(elapsed * 1.4) * 0.15;
    aman.position.y = life.pulse * 0.05;
    tolak.tick(dt);
    tepuk.tick(dt);
  };

  return { group, tolak, tepuk, place, setText, setBar, tick };
}

export type Board = ReturnType<typeof makeBoard>;
