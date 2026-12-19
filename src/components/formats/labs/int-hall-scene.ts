import * as THREE from "three";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import { addAll } from "@/lib/three-add";
import { fill } from "./inv-math";
import { signed } from "./int-math";
import {
  BOX_CAP, RACK_Z, SLIP_AT, STACK_X, SUMI_Z, TABLE, WAHYU_AT, balances, boxTagAt, boxX, crateAt, flightCurve, hallPoints,
  stackTagY, sumiX,
} from "./int-hall-layout";
import { TAG_BG, makeBox, makeCardPool, makeCrate, makeRack, makeSlipCard, makeTable } from "./int-hall-props";
import { addHall, makeSumi, makeWahyu } from "./int-hall-room";
import { makeTag } from "./int-hall-tag";

/** The words drawn on the stage (slot `{{n}}` of the stack tags: the number of crates). */
export interface HallWords {
  readonly stageIn: string;
  readonly stageOut: string;
  readonly sumi: string;
  readonly wahyu: string;
}

export interface HallBoxRig {
  readonly d: number;
  readonly band: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  readonly tag: THREE.Sprite;
  readonly cards: THREE.Group[];
  readonly curves: THREE.QuadraticBezierCurve3[];
  /** Flight progress of each card, 0 (on the table) → 1 (in the box). */
  readonly p: number[];
  /** How many cards the box shows now. */
  shown: number;
}

export interface HallRig {
  readonly words: HallWords;
  readonly crates: { in: THREE.Group[]; out: THREE.Group[] };
  readonly slip: THREE.Group;
  readonly tags: { in: THREE.Sprite; out: THREE.Sprite; slip: THREE.Sprite };
  readonly boxes: HallBoxRig[];
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
  /** Key of the slip on the table, so a new slip pops in. */
  slipKey: string;
  slipPop: number;
  last: number;
}

/** A crate pool for one stack: `max` crates, hidden until the slip on the table needs them. */
function stack(root: THREE.Group, kind: "in" | "out", x: number, max: number) {
  return times(max, (i) => {
    const crate = makeCrate(kind);
    crate.position.copy(crateAt(x, i));
    crate.scale.setScalar(0.001);
    root.add(crate);
    return crate;
  });
}

/**
 * Builds the hall: the slip table with its two crate stacks (in on the left, out on the right) and the slip, the
 * rack of balance boxes −max … max with their tags, a hidden pile of slip cards per box, Mbah Sumi and Wahyu.
 */
export function buildHallScene(scene: THREE.Scene, root: THREE.Group, max: number, words: HallWords): HallRig {
  addHall(scene, root, boxX(max) + 0.5);
  root.add(makeTable(), makeRack(max));

  const boxes = map(balances(max), (d): HallBoxRig => {
    const parts = makeBox(d);
    const tag = makeTag(signed(d, true), TAG_BG.box);
    tag.position.copy(boxTagAt(d));
    const cardColor = match(Math.sign(d))
      .with(-1, () => 0xfbe9e2)
      .with(1, () => 0xe6f0f8)
      .otherwise(() => 0xfbf3da);
    const cards = makeCardPool(BOX_CAP, cardColor);
    cards.forEach((c) => { c.visible = false; });
    addAll(root, parts.group, tag, ...cards);
    return { d, band: parts.band, hit: parts.hit, tag, cards, curves: times(BOX_CAP, (i) => flightCurve(d, i)), p: times(BOX_CAP, () => 1), shown: 0 };
  });

  const crates = { in: stack(root, "in", -STACK_X, max), out: stack(root, "out", STACK_X, max) };
  const slip = makeSlipCard();
  slip.position.copy(SLIP_AT);
  const tagY = stackTagY(max);
  const tags = {
    in: makeTag(fill(words.stageIn, { n: 0 }), TAG_BG.in),
    out: makeTag(fill(words.stageOut, { n: 0 }), TAG_BG.out),
    slip: makeTag("⟨0, 0⟩", TAG_BG.slip),
  };
  tags.in.position.set(-STACK_X, tagY, TABLE.z - 0.08);
  tags.out.position.set(STACK_X, tagY, TABLE.z - 0.08);
  tags.slip.position.set(0, TABLE.y + 0.24, SLIP_AT.z);

  const sx = sumiX(max);
  const names = [
    { tag: makeTag(words.sumi, TAG_BG.name), at: new THREE.Vector3(sx, 0.02, SUMI_Z + 0.42) },
    { tag: makeTag(words.wahyu, TAG_BG.name), at: new THREE.Vector3(WAHYU_AT.x, 0.02, WAHYU_AT.z + 0.4) },
  ];
  names.forEach(({ tag, at }) => tag.position.copy(at));
  addAll(root, slip, tags.in, tags.out, tags.slip, makeSumi(sx, SUMI_Z), makeWahyu(WAHYU_AT), ...map(names, "tag"));

  const labels = [...map(boxes, "tag"), tags.in, tags.out, tags.slip, ...map(names, "tag")];
  const bounds = new THREE.Box3().setFromPoints([...hallPoints(max), ...map(labels, "position"), new THREE.Vector3(0, 0, RACK_Z - 0.4)]);
  return { words, crates, slip, tags, boxes, labels, bounds, slipKey: "", slipPop: 1, last: 0 };
}
