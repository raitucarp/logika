import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeUjang } from "./people";
import { type Plan } from "./plan";
import { HULL, JALUR_Z, SIZE } from "./plan-sizes";
import { hitBox, label, scaleText } from "./sprites";
import type { Labels } from "./types";
import { HULL_WOOD, makeSeat } from "./canoe-helpers";
export const LABEL_LOOK = { naik: "#181c26", ikut: "#4a4f5c" };

export type Seat = ReturnType<typeof makeSeat>;

type Button = "prev" | "next";

function makePageButton(
  text: string,
  dots: string | null,
  x: number,
  plan: Plan,
  palette: GamePalette,
  button: Button
) {
  const { nila, paper, ink, inkSoft } = palette;
  const { pageWidth } = plan;
  const group = pickable(new THREE.Group(), { button });
  group.position.set(x, 0, JALUR_Z);
  const raft = makeBlock(pageWidth, 0.3, HULL.depth, { color: nila, halftone: 0.35 }, 0.08);
  const style = { color: paper, background: nila, border: ink, size: SIZE.arrow };
  const sign = label(text, style);
  sign.position.y = 0.42 + (SIZE.arrow * plan.textScale) / 2;
  group.add(raft, sign, hitBox(pageWidth + 0.2, 1.2, HULL.depth + 0.4));
  if (dots) {
    const more = label(dots, { color: ink, size: SIZE.arrow });
    more.position.y = sign.position.y + (SIZE.arrow * plan.textScale) / 0.9;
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

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

/** The carved bow before seat 1, with Ujang dancing on it (shown on the first page only). */
function makeBow(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  group.position.set(plan.bowX, 0, JALUR_Z);
  const base = makeBlock(1, HULL.height, HULL.depth * 0.8, { color: HULL_WOOD, halftone: 0.4 }, 0.12);
  const prow = makeBlock(0.3, 0.6, 0.3, { color: palette.soga, halftone: 0.3 }, 0.08);
  prow.position.set(-0.42, HULL.height - 0.05, 0);
  prow.rotation.z = 0.5;
  const ujang = makeUjang(palette);
  ujang.group.position.set(0.05, HULL.height, 0);
  group.add(base, prow, ujang.group);
  group.traverse(setNoFrame);
  return { group, ujang };
}

const hideMeshFrames = (mesh: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>) =>
  mesh.traverse(setNoFrame);

export function makeCanoe(plan: Plan, palette: GamePalette, labels: Labels) {
  const { pagePrevious, pageNext, dotsSign } = labels;
  const { visibleSeats, pageX, slotX, deltaX, isTall } = plan;
  const group = new THREE.Group();
  const createSeat = (index: number) => makeSeat(index, plan, palette);
  const seats = map(range(visibleSeats), createSeat);
  const previous = makePageButton(pagePrevious, null, -pageX, plan, palette, "prev");
  const next = makePageButton(pageNext, dotsSign, pageX, plan, palette, "next");
  const bow = makeBow(plan, palette);
  const tail = makeBlock(0.8, HULL.height, HULL.depth, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  tail.position.set(slotX(visibleSeats - 1) + deltaX / 2 + 0.4, 0, JALUR_Z);
  const head = makeBlock(0.8, HULL.height, HULL.depth, { color: HULL_WOOD, halftone: 0.4 }, 0.04);
  head.position.set(slotX(0) - deltaX / 2 - 0.4, 0, JALUR_Z);
  [tail, head].forEach(hideMeshFrames);
  group.add(...map(seats, "group"), previous.group, next.group, bow.group, tail, head);
  scaleText(group, plan.textScale);
  const setGroupVisible = (group: THREE.Group) => (group.visible = !isTall);
  // Tall canvases have no room for the rafts and the bow: the keypad turns the pages there.
  [previous.group, next.group].forEach(setGroupVisible);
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
  return { group, seats, previous, next, setFirst, tick };
}

export type Canoe = ReturnType<typeof makeCanoe>;
