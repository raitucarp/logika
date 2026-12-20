import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeDarmi } from "./people";
import { type Plan } from "./plan";
import { BUTTON_DEPTH, SIZE } from "./plan-sizes";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

interface LineStyle {
  color: string;
  size: number;
  background?: string;
  border?: string;
}

/**
 * The order board on the counter: three lines (who asks, the item or code
 * in large type, what to do), a strip that drains while Bu Darmi waits, and
 * Bu Darmi herself with her basket. In front stands the Aman chest, shown
 * only while Mei tests a candidate rule.
 */

const WOOD = "#7a4a2a";
const BOARD = "#2f3a3a";

function makeChest(text: string, palette: GamePalette) {
  const { sage, paper, ink } = palette;
  const group = pickable(new THREE.Group(), { button: "aman" });
  const body = new THREE.Group();
  const chest = makeBlock(1, 0.3, BUTTON_DEPTH, { color: sage, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1, 0.06, BUTTON_DEPTH + 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  lid.position.y = 0.3;
  body.add(chest, lid);
  const sign = label(text, { color: paper, background: sage, border: ink, size: SIZE.button });
  const hit = hitBox(1, 1.1, BUTTON_DEPTH + 0.4);
  group.add(body, sign, hit);
  const life = { age: 9, isHot: false };
  return {
    group,
    size: (width: number, signY: number) => {
      body.scale.x = width;
      hit.scale.x = width + 0.2;
      sign.position.y = signY;
    },
    bump: () => (life.age = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    tick: (deltaSeconds: number) => {
      life.age += deltaSeconds;
      const hop = Math.sin(Math.min(life.age * 9, Math.PI)) * 0.12 * Math.exp(-life.age * 2);
      body.position.y += (hop + (life.isHot ? 0.06 : 0) - body.position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

const createLine = (style: LineStyle) => label(" ", style);

export function makeDesk(labels: Labels, palette: GamePalette) {
  const { inkSoft, gold, paper, ink, soga } = palette;
  const group = new THREE.Group();
  const board = makeBlock(1, 1, 0.12, { color: BOARD, halftone: 0.3 }, 0.04);
  const frame = makeBlock(1, 0.14, 0.3, { color: WOOD, halftone: 0.4 }, 0.04);
  const track = makeBlock(1, 0.06, 0.04, { color: inkSoft, halftone: 0.2 }, 0.01);
  track.position.set(0, 0.2, 0.08);
  const fill = makeBlock(1, 0.07, 0.05, { color: gold, halftone: 0.2 }, 0.01);
  fill.position.set(0, 0.2, 0.09);
  const darmi = makeDarmi(palette);
  const styles = [
    { color: paper, size: SIZE.sub },
    { color: ink, background: paper, border: gold, size: SIZE.big },
    { color: paper, background: soga, border: ink, size: SIZE.title },
  ];
  const lines = map(styles, createLine);
  group.add(board, frame, track, fill, darmi, ...lines);
  const aman = makeChest(labels.amanSign, palette);
  const shown = ["", "", ""];
  const life = { width: 2 };

  const place = (plan: Plan, parent: THREE.Object3D) => {
    const { desk, deskWidth, boardHeight, lineY, buttonWidth, amanY } = plan;
    group.position.copy(desk);
    board.scale.set(deskWidth, boardHeight, 1);
    frame.scale.x = deskWidth + 0.1;
    life.width = deskWidth - 0.4;
    track.scale.x = life.width;
    const setPosition = ({ position }: THREE.Sprite, index: number) => position.set(0, lineY[index], 0.12);
    lines.forEach(setPosition);
    darmi.position.set(deskWidth / 2 + 0.45, 0, 0.35);
    aman.group.position.copy(plan.aman);
    aman.size(buttonWidth, amanY);
    parent.add(group, aman.group);
    const scaleTextForPlace = (group: THREE.Group) => scaleText(group, plan.textScale);
    [group, aman.group].forEach(scaleTextForPlace);
  };

  /** Lines bottom to top: what to do, the item or code, who asks. */
  const setText = (texts: string[]) => {
    const updateDeskLine = (text: string, index: number) => {
      if (text === shown[index]) return;
      shown[index] = text;
      retext(lines[index], text, styles[index]);
    };
    return texts.forEach(updateDeskLine);
  };

  /** Patience left (1 … 0), or null when nobody waits. */
  const setWait = (patienceLeft: number | null) => {
    track.visible = fill.visible = patienceLeft !== null;
    const shownPatience = Math.max(0.001, Math.min(1, patienceLeft ?? 0));
    fill.scale.x = shownPatience * life.width;
    fill.position.x = (-life.width * (1 - shownPatience)) / 2;
    fill.material.color.set(shownPatience < 0.3 ? soga : gold);
  };

  const setAman = (isOn: boolean) => (aman.group.visible = isOn);

  const tick = (deltaSeconds: number, elapsed: number) => {
    darmi.rotation.y = -0.4 + Math.sin(elapsed * 0.9) * 0.15;
    darmi.position.y = Math.abs(Math.sin(elapsed * 1.8)) * 0.02;
    aman.tick(deltaSeconds);
  };

  return { group, aman, place, setText, setWait, setAman, tick };
}

export type Desk = ReturnType<typeof makeDesk>;
