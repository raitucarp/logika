import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { DRAWER, RACK_Z, SIZE, type Plan } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * Engkong Liong's long rack of herb drawers: a window of W numbered drawers
 * (the ledger code painted above each one, the herbs inside written on its
 * front) with page buttons at both ends, because the rack never ends. A
 * drawer slides out when hovered or opened, and a ring at its foot lights
 * for hints and mistakes.
 */

const TEAK = "#6b3f24";
export const FRONT = { empty: "#caa274", filled: "#f3e6c9", closed: "#8c5a36", crash: "#e3a08f" };
export type FrontLook = keyof typeof FRONT;

interface ShownState {
  num: string;
  item: string;
  look: FrontLook;
}

function makeSlot(index: number, plan: Plan, palette: GamePalette) {
  const { gold, ink, paper } = palette;
  const { slotX, dx, numY, itemY, itemZ } = plan;
  const group = pickable(new THREE.Group(), { slot: index });
  group.position.set(slotX(index), 0, RACK_Z);
  const width = dx - 0.08;
  const body = makeBlock(width, DRAWER.h, DRAWER.d, { color: TEAK, halftone: 0.4 }, 0.05);
  const front = makeBlock(width - 0.16, DRAWER.h - 0.2, 0.08, { color: FRONT.empty, halftone: 0.25 }, 0.03);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), makeRisoMaterial({ color: gold, metalness: 0.4 }));
  knob.position.set(0, 0.2, 0.06);
  const drawer = new THREE.Group();
  drawer.add(front, knob);
  drawer.position.set(0, 0.1, DRAWER.d / 2 - 0.02);
  const numStyle = { color: ink, background: paper, border: gold, size: SIZE.num };
  const itemStyle = { color: ink, size: SIZE.item };
  const num = label(" ", numStyle);
  num.position.set(0, numY, 0);
  const item = label(" ", itemStyle);
  item.position.set(0, itemY, itemZ - RACK_Z);
  const ring = makeMarker(gold, 0.42);
  ring.position.set(0, 0.03, DRAWER.d / 2 + 0.42);
  ring.visible = false;
  group.add(body, drawer, num, item, ring, hitBox(width + 0.04, DRAWER.h + 0.6, DRAWER.d + 0.5));
  const shown: ShownState = { num: "", item: "", look: "empty" };
  const life = { open: 0, hop: 9 };
  return {
    group,
    setNumber: (text: string) => {
      if (text === shown.num) return;
      shown.num = text;
      retext(num, text, numStyle);
    },
    setItem: (text: string) => {
      item.visible = text !== "";
      if (text === shown.item || text === "") return;
      shown.item = text;
      retext(item, text, itemStyle);
    },
    setLook: (look: FrontLook) => {
      if (look === shown.look) return;
      shown.look = look;
      front.material.color.set(FRONT[look]);
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) ring.material.uniforms?.uColor?.value.set(color);
    },
    hop: () => (life.hop = 0),
    pose: (isHot: boolean, deltaSeconds: number) => {
      life.hop += deltaSeconds;
      const pull = Math.sin(Math.min(life.hop * 3, Math.PI)) * 0.34;
      life.open += ((isHot ? 0.12 : 0) + pull - life.open) * (1 - Math.exp(-deltaSeconds * 12));
      drawer.position.z = DRAWER.d / 2 - 0.02 + life.open;
    },
  };
}

export type Slot = ReturnType<typeof makeSlot>;

function makePageButton(text: string, dots: string | null, x: number, plan: Plan, palette: GamePalette, button: "prev" | "next") {
  const { nila, paper, ink, inkSoft } = palette;
  const { pageW } = plan;
  const group = pickable(new THREE.Group(), { button });
  group.position.set(x, 0, RACK_Z);
  const block = makeBlock(pageW, 0.42, DRAWER.d, { color: nila, halftone: 0.35 }, 0.08);
  const style = { color: paper, background: nila, border: ink, size: SIZE.arrow };
  const sign = label(text, style);
  sign.position.y = 0.5 + (SIZE.arrow * plan.k) / 2;
  group.add(block, sign, hitBox(pageW + 0.2, 1.2, DRAWER.d + 0.4));
  if (dots) {
    const more = label(dots, { color: ink, size: SIZE.arrow });
    more.position.y = sign.position.y + (SIZE.arrow * plan.k) / 0.9;
    group.add(more);
  }
  return {
    group,
    setEnabled: (isOn: boolean) => {
      block.material.color.set(isOn ? nila : inkSoft);
      sign.material.opacity = isOn ? 1 : 0.45;
    },
  };
}

export function makeRack(plan: Plan, palette: GamePalette, labels: Labels) {
  const { pagePrev, pageNext, dotsSign } = labels;
  const { W, pageX, dx } = plan;
  const group = new THREE.Group();
  const slots = map(range(W), (index) => makeSlot(index, plan, palette));
  const previous = makePageButton(pagePrev, null, -pageX, plan, palette, "prev");
  const next = makePageButton(pageNext, dotsSign, pageX, plan, palette, "next");
  const plinth = makeBlock(W * dx + 0.2, 0.08, DRAWER.d + 0.2, { color: TEAK, halftone: 0.3 }, 0.03);
  plinth.position.set(0, -0.06, RACK_Z);
  const cornice = makeBlock(W * dx + 0.3, 0.12, DRAWER.d + 0.12, { color: palette.soga, halftone: 0.35 }, 0.04);
  cornice.position.set(0, DRAWER.h, RACK_Z);
  group.add(plinth, cornice, ...map(slots, "group"), previous.group, next.group);
  scaleText(group, plan.k);
  return { group, slots, prev: previous, next };
}

export type Rack = ReturnType<typeof makeRack>;
