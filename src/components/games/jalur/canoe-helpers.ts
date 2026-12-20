import * as THREE from "three";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeRower } from "./people";
import { type Plan } from "./plan";
import { HULL, JALUR_Z, SIZE } from "./plan-sizes";
import { hitBox, label, retext } from "./sprites";

/**
 * The long racing canoe: a window of W numbered seats (the seat number on a
 * plate above, the rower's pair painted on the hull below), page buttons on
 * rafts at both ends because the jalur never ends, the carved bow with Ujang
 * dancing before seat 1, and a hull that runs on past the last seat shown.
 */
export const HULL_WOOD = "#4f3220";

const PLANK = "#b98a4e";

export function makeSeat(index: number, plan: Plan, palette: GamePalette) {
  const { gold, soga, ink, paper } = palette;
  const { slotX, deltaX, numberY, itemY, itemZ } = plan;
  const group = pickable(new THREE.Group(), { slot: index });
  group.position.set(slotX(index), 0, JALUR_Z);
  const hull = makeBlock(deltaX + 0.02, HULL.height, HULL.depth, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  const stripe = makeBlock(deltaX + 0.02, 0.07, 0.03, { color: index % 2 ? gold : soga, halftone: 0.25 }, 0.01);
  stripe.position.set(0, HULL.height - 0.1, HULL.depth / 2);
  const plank = makeBlock(0.42, 0.05, HULL.depth - 0.12, { color: PLANK, halftone: 0.3 }, 0.02);
  plank.position.y = HULL.height;
  const rower = makeRower(soga);
  rower.group.position.y = HULL.height - 0.02;
  rower.group.visible = false;
  const numberStyle = { color: ink, background: paper, border: gold, size: SIZE.number };
  const itemStyle = (color: string) => ({ color, background: paper, size: SIZE.item });
  const number = label(" ", numberStyle);
  number.position.set(0, numberY, 0);
  const item = label(" ", itemStyle(ink));
  item.position.set(0, itemY, itemZ - JALUR_Z);
  const ring = makeMarker(gold, 0.42);
  ring.position.set(0, HULL.height + 0.08, 0);
  ring.visible = false;
  group.add(hull, stripe, plank, rower.group, number, item, ring, hitBox(deltaX, 1.6, HULL.depth + 0.6));
  const shown = { number: "", item: "", color: "" };
  const life = { hop: 9 };
  return {
    group,
    setNumber: (text: string) => {
      if (text === shown.number) return;
      shown.number = text;
      retext(number, text, numberStyle);
    },
    /** The rower's pair on the hull ("" hides it), in the look of a boarded or a following rower. */
    setItem: (text: string, color: string) => {
      item.visible = text !== "";
      if ((text === shown.item && color === shown.color) || text === "") return;
      Object.assign(shown, { item: text, color });
      retext(item, text, itemStyle(color));
    },
    setRower: (color: string | null) => {
      rower.group.visible = color !== null;
      if (color) rower.tint(color);
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) ring.material.uniforms?.uColor?.value.set(color);
    },
    hop: () => (life.hop = 0),
    pose: (deltaSeconds: number, phase: number) => {
      life.hop += deltaSeconds;
      rower.group.position.y = HULL.height - 0.02 + Math.sin(Math.min(life.hop * 4, Math.PI)) * 0.25;
      rower.stroke(phase);
    },
  };
}
