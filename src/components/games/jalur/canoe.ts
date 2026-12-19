import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeRower, makeUjang } from "./people";
import { HULL, JALUR_Z, SIZE, type Plan } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * The long racing canoe: a window of W numbered seats (the seat number on a
 * plate above, the rower's pair painted on the hull below), page buttons on
 * rafts at both ends because the jalur never ends, the carved bow with Ujang
 * dancing before seat 1, and a hull that runs on past the last seat shown.
 */

const HULL_WOOD = "#4f3220";
const PLANK = "#b98a4e";
export const LABEL_LOOK = { naik: "#181c26", ikut: "#4a4f5c" };

function makeSeat(index: number, plan: Plan, palette: GamePalette) {
  const { gold, soga, ink, paper } = palette;
  const { slotX, dx, numY, itemY, itemZ } = plan;
  const group = pickable(new THREE.Group(), { slot: index });
  group.position.set(slotX(index), 0, JALUR_Z);
  const hull = makeBlock(dx + 0.02, HULL.h, HULL.d, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  const stripe = makeBlock(dx + 0.02, 0.07, 0.03, { color: index % 2 ? gold : soga, halftone: 0.25 }, 0.01);
  stripe.position.set(0, HULL.h - 0.1, HULL.d / 2);
  const plank = makeBlock(0.42, 0.05, HULL.d - 0.12, { color: PLANK, halftone: 0.3 }, 0.02);
  plank.position.y = HULL.h;
  const rower = makeRower(soga);
  rower.group.position.y = HULL.h - 0.02;
  rower.group.visible = false;
  const numStyle = { color: ink, background: paper, border: gold, size: SIZE.num };
  const itemStyle = (color: string) => ({ color, background: paper, size: SIZE.item });
  const num = label(" ", numStyle);
  num.position.set(0, numY, 0);
  const item = label(" ", itemStyle(ink));
  item.position.set(0, itemY, itemZ - JALUR_Z);
  const ring = makeMarker(gold, 0.42);
  ring.position.set(0, HULL.h + 0.08, 0);
  ring.visible = false;
  group.add(hull, stripe, plank, rower.group, num, item, ring, hitBox(dx, 1.6, HULL.d + 0.6));
  const shown = { num: "", item: "", color: "" };
  const life = { hop: 9 };
  return {
    group,
    setNumber: (text: string) => {
      if (text === shown.num) return;
      shown.num = text;
      retext(num, text, numStyle);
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
      rower.group.position.y = HULL.h - 0.02 + Math.sin(Math.min(life.hop * 4, Math.PI)) * 0.25;
      rower.stroke(phase);
    },
  };
}

export type Seat = ReturnType<typeof makeSeat>;

function makePageButton(text: string, dots: string | null, x: number, plan: Plan, palette: GamePalette, button: "prev" | "next") {
  const { nila, paper, ink, inkSoft } = palette;
  const { pageW } = plan;
  const group = pickable(new THREE.Group(), { button });
  group.position.set(x, 0, JALUR_Z);
  const raft = makeBlock(pageW, 0.3, HULL.d, { color: nila, halftone: 0.35 }, 0.08);
  const style = { color: paper, background: nila, border: ink, size: SIZE.arrow };
  const sign = label(text, style);
  sign.position.y = 0.42 + (SIZE.arrow * plan.k) / 2;
  group.add(raft, sign, hitBox(pageW + 0.2, 1.2, HULL.d + 0.4));
  if (dots) {
    const more = label(dots, { color: ink, size: SIZE.arrow });
    more.position.y = sign.position.y + (SIZE.arrow * plan.k) / 0.9;
    group.add(more);
  }
  return {
    group,
    setEnabled: (isOn: boolean) => {
      raft.material.color.set(isOn ? nila : inkSoft);
      sign.material.opacity = isOn ? 1 : 0.45;
    },
  };
}

/** The carved bow before seat 1, with Ujang dancing on it (shown on the first page only). */
function makeBow(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  group.position.set(plan.bowX, 0, JALUR_Z);
  const base = makeBlock(1, HULL.h, HULL.d * 0.8, { color: HULL_WOOD, halftone: 0.4 }, 0.12);
  const prow = makeBlock(0.3, 0.6, 0.3, { color: palette.soga, halftone: 0.3 }, 0.08);
  prow.position.set(-0.42, HULL.h - 0.05, 0);
  prow.rotation.z = 0.5;
  const ujang = makeUjang(palette);
  ujang.group.position.set(0.05, HULL.h, 0);
  group.add(base, prow, ujang.group);
  group.traverse(({ userData }) => (userData.noFrame = true));
  return { group, ujang };
}

export function makeCanoe(plan: Plan, palette: GamePalette, labels: Labels) {
  const { pagePrev, pageNext, dotsSign } = labels;
  const { W, pageX, slotX, dx, isTall } = plan;
  const group = new THREE.Group();
  const seats = map(range(W), (index) => makeSeat(index, plan, palette));
  const previous = makePageButton(pagePrev, null, -pageX, plan, palette, "prev");
  const next = makePageButton(pageNext, dotsSign, pageX, plan, palette, "next");
  const bow = makeBow(plan, palette);
  const tail = makeBlock(0.8, HULL.h, HULL.d, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  tail.position.set(slotX(W - 1) + dx / 2 + 0.4, 0, JALUR_Z);
  const head = makeBlock(0.8, HULL.h, HULL.d, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  head.position.set(slotX(0) - dx / 2 - 0.4, 0, JALUR_Z);
  [tail, head].forEach((mesh) => mesh.traverse(({ userData }) => (userData.noFrame = true)));
  group.add(...map(seats, "group"), previous.group, next.group, bow.group, tail, head);
  scaleText(group, plan.k);
  // Tall canvases have no room for the rafts and the bow: the keypad turns the pages there.
  [previous.group, next.group].forEach((group) => (group.visible = !isTall));
  /** The bow shows on the first page; later pages show the hull running on. */
  const setFirst = (isFirst: boolean) => {
    bow.group.visible = isFirst && !isTall;
    head.visible = !bow.group.visible;
  };
  const tick = (elapsed: number, beat: number) => {
    group.position.y = Math.sin(elapsed * 1.6) * 0.025;
    bow.ujang.group.rotation.y = Math.sin(elapsed * (1.5 + beat)) * 0.5;
    bow.ujang.arms.rotation.z = Math.sin(elapsed * (3 + 2 * beat)) * 0.5;
  };
  return { group, seats, prev: previous, next, setFirst, tick };
}

export type Canoe = ReturnType<typeof makeCanoe>;
