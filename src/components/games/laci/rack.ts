import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { DRAWER, RACK_Z, SIZE } from "./plan-sizes";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";
import { makePageButton } from "./rack-page-button";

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
  number: string;
  item: string;
  look: FrontLook;
}

function makeSlot(index: number, plan: Plan, palette: GamePalette) {
  const { gold, ink, paper } = palette;
  const { slotX, deltaX, numberY, itemY, itemZ } = plan;
  const group = pickable(new THREE.Group(), { slot: index });
  group.position.set(slotX(index), 0, RACK_Z);
  const width = deltaX - 0.08;
  const body = makeBlock(width, DRAWER.height, DRAWER.depth, { color: TEAK, halftone: 0.4 }, 0.05);
  const front = makeBlock(width - 0.16, DRAWER.height - 0.2, 0.08, { color: FRONT.empty, halftone: 0.25 }, 0.03);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), makeRisoMaterial({ color: gold, metalness: 0.4 }));
  knob.position.set(0, 0.2, 0.06);
  const drawer = new THREE.Group();
  drawer.add(front, knob);
  drawer.position.set(0, 0.1, DRAWER.depth / 2 - 0.02);
  const numberStyle = { color: ink, background: paper, border: gold, size: SIZE.number };
  const itemStyle = { color: ink, size: SIZE.item };
  const number = label(" ", numberStyle);
  number.position.set(0, numberY, 0);
  const item = label(" ", itemStyle);
  item.position.set(0, itemY, itemZ - RACK_Z);
  const ring = makeMarker(gold, 0.42);
  ring.position.set(0, 0.03, DRAWER.depth / 2 + 0.42);
  ring.visible = false;
  group.add(body, drawer, number, item, ring, hitBox(width + 0.04, DRAWER.height + 0.6, DRAWER.depth + 0.5));
  const shown: ShownState = { number: "", item: "", look: "empty" };
  const life = { open: 0, hop: 9 };
  return {
    group,
    setNumber: (text: string) => {
      if (text === shown.number) return;
      shown.number = text;
      retext(number, text, numberStyle);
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
      drawer.position.z = DRAWER.depth / 2 - 0.02 + life.open;
    },
  };
}

export type Slot = ReturnType<typeof makeSlot>;

export function makeRack(plan: Plan, palette: GamePalette, labels: Labels) {
  const { pagePrevious, pageNext, dotsSign } = labels;
  const { visibleDrawers, pageX, deltaX } = plan;
  const group = new THREE.Group();
  const createSlot = (index: number) => makeSlot(index, plan, palette);
  const slots = map(range(visibleDrawers), createSlot);
  const previous = makePageButton(pagePrevious, null, -pageX, plan, palette, "prev");
  const next = makePageButton(pageNext, dotsSign, pageX, plan, palette, "next");
  const plinth = makeBlock(
    visibleDrawers * deltaX + 0.2,
    0.08,
    DRAWER.depth + 0.2,
    { color: TEAK, halftone: 0.3 },
    0.03
  );
  plinth.position.set(0, -0.06, RACK_Z);
  const cornice = makeBlock(
    visibleDrawers * deltaX + 0.3,
    0.12,
    DRAWER.depth + 0.12,
    { color: palette.soga, halftone: 0.35 },
    0.04
  );
  cornice.position.set(0, DRAWER.height, RACK_Z);
  group.add(plinth, cornice, ...map(slots, "group"), previous.group, next.group);
  scaleText(group, plan.textScale);
  return { group, slots, previous, next };
}

export type Rack = ReturnType<typeof makeRack>;
