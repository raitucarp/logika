import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeSitti } from "./people";
import { BUTTON_D, SIZE, type Plan } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * Puang Sitti's low writing desk: three lines of text (the demand, its
 * round trip in short, the letter), a strip that drains as the tide turns
 * (only on letters in a hurry), and Puang Sitti kneeling behind it. In front
 * stand two chests: Uji (send the letter there and back) and Mustahil
 * (declare that no reverse dictionary can do what the letter asks).
 */

const WOOD = "#8a5a36";

function makeChest(text: string, color: string, palette: GamePalette, pick: Record<string, unknown>) {
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const chest = makeBlock(1, 0.3, BUTTON_D, { color, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1, 0.07, BUTTON_D + 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  lid.position.y = 0.31;
  body.add(chest, lid);
  const sign = label(text, { color: palette.paper, background: color, border: palette.ink, size: SIZE.button });
  const hit = hitBox(1, 1.2, BUTTON_D + 0.4);
  group.add(body, sign, hit);
  const life = { t: 9, isHot: false };
  return {
    group,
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

export function makeDesk(labels: Labels, palette: GamePalette) {
  const { paperDeep, water, paper, nila, gold, soga, sage } = palette;
  const { ujiSign, mustahilSign } = labels;
  const group = new THREE.Group();
  const table = makeBlock(1, 0.36, 0.9, { color: WOOD, halftone: 0.4 }, 0.08);
  const track = makeBlock(1, 0.06, 0.16, { color: paperDeep, halftone: 0.2 }, 0.03);
  track.position.set(0, 0.38, 0.28);
  const fill = makeBlock(1, 0.07, 0.17, { color: water, halftone: 0.2 }, 0.03);
  fill.position.set(0, 0.39, 0.28);
  const sitti = makeSitti(palette);
  sitti.position.set(0, 0, -0.85);
  const styles = [
    { color: paper, background: nila, border: palette.ink, size: SIZE.title },
    { color: palette.ink, background: paper, border: gold, size: SIZE.line },
    { color: paper, background: soga, border: palette.ink, size: SIZE.line },
  ];
  const lines = map(styles, (style) => label(" ", style));
  group.add(table, track, fill, sitti, ...lines);
  const uji = makeChest(ujiSign, sage, palette, { button: "uji" });
  const mustahil = makeChest(mustahilSign, soga, palette, { button: "mustahil" });
  const shown = ["", "", ""];
  const life = { width: 2.1 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    const { board, boardW, lineY, buttonW, signY } = plan;
    group.position.copy(board);
    table.scale.x = boardW;
    life.width = boardW - 0.5;
    track.scale.x = life.width;
    lines.forEach(({ position }, index) => position.set(0, lineY[index], 0.1));
    sitti.position.x = -boardW / 2 + 0.35;
    uji.group.position.copy(plan.uji);
    mustahil.group.position.copy(plan.mustahil);
    [uji, mustahil].forEach(({ size }) => size(buttonW, signY));
    parent.add(group, uji.group, mustahil.group);
    [group, uji.group, mustahil.group].forEach((group) => scaleText(group, plan.k));
  };

  const setText = (texts: string[]) =>
    texts.forEach((text, index) => {
      if (text === shown[index]) return;
      shown[index] = text;
      retext(lines[index], text, styles[index]);
    });

  /** Tide left (1 … 0), or null on letters without a hurry. */
  const setTide = (p: number | null) => {
    track.visible = fill.visible = p !== null;
    const q = Math.max(0.001, Math.min(1, p ?? 0));
    fill.scale.x = q * life.width;
    fill.position.x = (-life.width * (1 - q)) / 2;
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    sitti.rotation.y = 0.5 + Math.sin(elapsed * 1.1) * 0.15;
    uji.tick(deltaSeconds);
    mustahil.tick(deltaSeconds);
  };

  return { group, uji, mustahil, place, setText, setTide, tick };
}

export type Desk = ReturnType<typeof makeDesk>;
