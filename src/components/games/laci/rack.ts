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

function makeSlot(i: number, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { slot: i });
  group.position.set(plan.slotX(i), 0, RACK_Z);
  const w = plan.dx - 0.08;
  const body = makeBlock(w, DRAWER.h, DRAWER.d, { color: TEAK, halftone: 0.4 }, 0.05);
  const front = makeBlock(w - 0.16, DRAWER.h - 0.2, 0.08, { color: FRONT.empty, halftone: 0.25 }, 0.03);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), makeRisoMaterial({ color: palette.gold, metalness: 0.4 }));
  knob.position.set(0, 0.2, 0.06);
  const drawer = new THREE.Group();
  drawer.add(front, knob);
  drawer.position.set(0, 0.1, DRAWER.d / 2 - 0.02);
  const numStyle = { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.num };
  const itemStyle = { color: palette.ink, size: SIZE.item };
  const num = label(" ", numStyle);
  num.position.set(0, plan.numY, 0);
  const item = label(" ", itemStyle);
  item.position.set(0, plan.itemY, plan.itemZ - RACK_Z);
  const ring = makeMarker(palette.gold, 0.42);
  ring.position.set(0, 0.03, DRAWER.d / 2 + 0.42);
  ring.visible = false;
  group.add(body, drawer, num, item, ring, hitBox(w + 0.04, DRAWER.h + 0.6, DRAWER.d + 0.5));
  const shown = { num: "", item: "", look: "empty" as FrontLook };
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
      (front.material as THREE.MeshStandardMaterial).color.set(FRONT[look]);
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
    },
    hop: () => (life.hop = 0),
    pose: (hot: boolean, dt: number) => {
      life.hop += dt;
      const pull = Math.sin(Math.min(life.hop * 3, Math.PI)) * 0.34;
      life.open += ((hot ? 0.12 : 0) + pull - life.open) * (1 - Math.exp(-dt * 12));
      drawer.position.z = DRAWER.d / 2 - 0.02 + life.open;
    },
  };
}

export type Slot = ReturnType<typeof makeSlot>;

function makePageButton(text: string, dots: string | null, x: number, plan: Plan, palette: GamePalette, button: "prev" | "next") {
  const group = pickable(new THREE.Group(), { button });
  group.position.set(x, 0, RACK_Z);
  const block = makeBlock(plan.pageW, 0.42, DRAWER.d, { color: palette.nila, halftone: 0.35 }, 0.08);
  const style = { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.arrow };
  const sign = label(text, style);
  sign.position.y = 0.5 + (SIZE.arrow * plan.k) / 2;
  group.add(block, sign, hitBox(plan.pageW + 0.2, 1.2, DRAWER.d + 0.4));
  if (dots) {
    const more = label(dots, { color: palette.ink, size: SIZE.arrow });
    more.position.y = sign.position.y + (SIZE.arrow * plan.k) / 0.9;
    group.add(more);
  }
  return {
    group,
    setEnabled: (on: boolean) => {
      (block.material as THREE.MeshStandardMaterial).color.set(on ? palette.nila : palette.inkSoft);
      sign.material.opacity = on ? 1 : 0.45;
    },
  };
}

export function makeRack(plan: Plan, palette: GamePalette, labels: Labels) {
  const group = new THREE.Group();
  const slots = map(range(plan.W), (i) => makeSlot(i, plan, palette));
  const prev = makePageButton(labels.pagePrev, null, -plan.pageX, plan, palette, "prev");
  const next = makePageButton(labels.pageNext, labels.dotsSign, plan.pageX, plan, palette, "next");
  const plinth = makeBlock(plan.W * plan.dx + 0.2, 0.08, DRAWER.d + 0.2, { color: TEAK, halftone: 0.3 }, 0.03);
  plinth.position.set(0, -0.06, RACK_Z);
  const cornice = makeBlock(plan.W * plan.dx + 0.3, 0.12, DRAWER.d + 0.12, { color: palette.soga, halftone: 0.35 }, 0.04);
  cornice.position.set(0, DRAWER.h, RACK_Z);
  group.add(plinth, cornice, ...map(slots, "group"), prev.group, next.group);
  scaleText(group, plan.k);
  return { group, slots, prev, next };
}

export type Rack = ReturnType<typeof makeRack>;
