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
  const table = makeBlock(1, 0.36, 0.9, { color: WOOD, halftone: 0.4 }, 0.08);
  const track = makeBlock(1, 0.06, 0.16, { color: palette.paperDeep, halftone: 0.2 }, 0.03);
  track.position.set(0, 0.38, 0.28);
  const fill = makeBlock(1, 0.07, 0.17, { color: palette.water, halftone: 0.2 }, 0.03);
  fill.position.set(0, 0.39, 0.28);
  const sitti = makeSitti(palette);
  sitti.position.set(0, 0, -0.85);
  const styles = [
    { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.title },
    { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.line },
    { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.line },
  ];
  const lines = map(styles, (s) => label(" ", s));
  group.add(table, track, fill, sitti, ...lines);
  const uji = makeChest(labels.ujiSign, palette.sage, palette, { button: "uji" });
  const mustahil = makeChest(labels.mustahilSign, palette.soga, palette, { button: "mustahil" });
  const shown = ["", "", ""];
  const life = { width: 2.1 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    group.position.copy(plan.board);
    table.scale.x = plan.boardW;
    life.width = plan.boardW - 0.5;
    track.scale.x = life.width;
    lines.forEach((l, i) => l.position.set(0, plan.lineY[i], 0.1));
    sitti.position.x = -plan.boardW / 2 + 0.35;
    uji.group.position.copy(plan.uji);
    mustahil.group.position.copy(plan.mustahil);
    [uji, mustahil].forEach((b) => b.size(plan.buttonW, plan.signY));
    parent.add(group, uji.group, mustahil.group);
    [group, uji.group, mustahil.group].forEach((g) => scaleText(g, plan.k));
  };

  const setText = (texts: string[]) =>
    texts.forEach((t, i) => {
      if (t === shown[i]) return;
      shown[i] = t;
      retext(lines[i], t, styles[i]);
    });

  /** Tide left (1 … 0), or null on letters without a hurry. */
  const setTide = (p: number | null) => {
    track.visible = fill.visible = p !== null;
    const q = Math.max(0.001, Math.min(1, p ?? 0));
    fill.scale.x = q * life.width;
    fill.position.x = (-life.width * (1 - q)) / 2;
  };

  const tick = (dt: number, elapsed: number) => {
    sitti.rotation.y = 0.5 + Math.sin(elapsed * 1.1) * 0.15;
    uji.tick(dt);
    mustahil.tick(dt);
  };

  return { group, uji, mustahil, place, setText, setTide, tick };
}

export type Desk = ReturnType<typeof makeDesk>;
