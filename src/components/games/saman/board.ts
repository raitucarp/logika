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
  const { paper, ink } = palette;
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const chest = makeBlock(1, 0.3, BUTTON_D, { color, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1, 0.07, BUTTON_D + 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  lid.position.y = 0.31;
  body.add(chest, lid);
  const sign = label(text, { color: paper, background: color, border: ink, size: SIZE.button });
  const hit = hitBox(1, 1.2, BUTTON_D + 0.4);
  group.add(body, sign, hit);
  const life = { t: 9, isHot: false };
  return {
    group,
    /** Width of the chest (and of its hit volume) and height of the sign. */
    size: (width: number, signY: number) => {
      body.scale.x = width;
      hit.scale.x = width + 0.2;
      sign.position.y = signY;
    },
    bump: () => (life.t = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    tick: (deltaSeconds: number) => {
      life.t += deltaSeconds;
      const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.12 * Math.exp(-life.t * 2);
      body.position.y += (hop + (life.isHot ? 0.06 : 0) - body.position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

export function makeBoard(labels: Labels, palette: GamePalette) {
  const { paperDeep, gold, paper, soga, ink, nila, sage } = palette;
  const { tolakSign, tepukSign } = labels;
  const group = new THREE.Group();
  const table = makeBlock(1, 0.36, 0.9, { color: WOOD, halftone: 0.4 }, 0.08);
  const track = makeBlock(1, 0.06, 0.16, { color: paperDeep, halftone: 0.2 }, 0.03);
  track.position.set(0, 0.38, 0.28);
  const fill = makeBlock(1, 0.07, 0.17, { color: gold, halftone: 0.2 }, 0.03);
  fill.position.set(0, 0.39, 0.28);
  const aman = makeAman(palette);
  aman.position.set(0, 0, -0.85);
  const styles = [
    { color: paper, background: soga, border: ink, size: SIZE.title },
    { color: ink, background: paper, border: nila, size: SIZE.line },
    { color: paper, background: nila, border: ink, size: SIZE.line },
  ];
  const lines = map(styles, (style) => label(" ", style));
  group.add(table, track, fill, aman, ...lines);
  const tolak = makeButton(tolakSign, soga, palette, { button: "tolak" });
  const tepuk = makeButton(tepukSign, sage, palette, { button: "tepuk" });
  const shown = ["", "", ""];
  const life = { pulse: 0, width: 2.6 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    const { board, boardW, lineY, buttonW, signY } = plan;
    group.position.copy(board);
    table.scale.x = boardW;
    life.width = boardW - 0.5;
    track.scale.x = life.width;
    lines.forEach(({ position }, index) => position.set(0, lineY[index], 0.1));
    aman.position.x = -boardW / 2 + 0.35;
    tolak.group.position.copy(plan.tolak);
    tepuk.group.position.copy(plan.tepuk);
    [tolak, tepuk].forEach(({ size }) => size(buttonW, signY));
    parent.add(group, tolak.group, tepuk.group);
    scaleText(group, plan.k);
    scaleText(tolak.group, plan.k);
    scaleText(tepuk.group, plan.k);
  };

  const setText = (texts: string[]) =>
    texts.forEach((text, index) => {
      if (text === shown[index]) return;
      shown[index] = text;
      retext(lines[index], text, styles[index]);
    });

  /** Bar progress (0…1); `beat` pulses the strip and Aman Sabri. */
  const setBar = (p: number, isBeat: boolean) => {
    fill.scale.x = Math.max(0.001, Math.min(1, p)) * life.width;
    fill.position.x = (-life.width * (1 - Math.min(1, p))) / 2;
    if (isBeat) life.pulse = 1;
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    life.pulse = Math.max(0, life.pulse - deltaSeconds * 3);
    fill.scale.y = 1 + life.pulse * 1.5;
    aman.rotation.y = 0.5 + Math.sin(elapsed * 1.4) * 0.15;
    aman.position.y = life.pulse * 0.05;
    tolak.tick(deltaSeconds);
    tepuk.tick(deltaSeconds);
  };

  return { group, tolak, tepuk, place, setText, setBar, tick };
}

export type Board = ReturnType<typeof makeBoard>;
