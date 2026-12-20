import * as THREE from "three";
import { constant, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { addAll } from "@/lib/three-add";
import { fill } from "./inverse-math-text";
import { signed } from "./integer-math";
import {
  BOX_CAP,
  RACK_Z,
  SLIP_AT,
  STACK_X,
  SUMI_Z,
  TABLE,
  WAHYU_AT,
  balances,
  boxTagAt,
  boxX,
  crateAt,
  flightCurve,
  hallPoints,
  stackTagY,
  sumiX,
} from "./integer-hall-layout";
import { makeCardPool, makeCrate, makeRack, makeSlipCard, makeTable } from "./integer-hall-props";
import { TAG_BACKGROUND } from "./integer-hall-mesh";
import { makeBox } from "./integer-hall-box";
import { addHall, makeSumi, makeWahyu } from "./integer-hall-room";
import { makeTag } from "./integer-hall-tag";
import type { HallBoxRig, HallRig, HallWords } from "./integer-hall-scene-types";

interface CopyPositionInput {
  tag: THREE.Sprite;
  at: THREE.Vector3;
}

type StackKind = "in" | "out";

/** A crate pool for one stack: `max` crates, hidden until the slip on the table needs them. */
function stack(root: THREE.Group, kind: StackKind, x: number, max: number) {
  const createCrate = (index: number) => {
    const crate = makeCrate(kind);
    crate.position.copy(crateAt(x, index));
    crate.scale.setScalar(0.001);
    root.add(crate);
    return crate;
  };
  return times(max, createCrate);
}

const setCardVisible = (card: THREE.Group) => {
  card.visible = false;
};
const copyPosition = ({ tag, at }: CopyPositionInput) => tag.position.copy(at);

/**
 * Builds the hall: the slip table with its two crate stacks (in on the left, out on the right) and the slip, the
 * rack of balance boxes −max … max with their tags, a hidden pile of slip cards per box, Mbah Sumi and Wahyu.
 */
export function buildHallScene(scene: THREE.Scene, root: THREE.Group, max: number, words: HallWords): HallRig {
  addHall(scene, root, boxX(max) + 0.5);
  root.add(makeTable(), makeRack(max));
  const createBox = (balance: number): HallBoxRig => {
    const parts = makeBox(balance);
    const tag = makeTag(signed(balance, true), TAG_BACKGROUND.box);
    tag.position.copy(boxTagAt(balance));
    const cardColor = match(Math.sign(balance))
      .with(-1, constant(0xfbe9e2))
      .with(1, constant(0xe6f0f8))
      .otherwise(constant(0xfbf3da));
    const cards = makeCardPool(BOX_CAP, cardColor);
    cards.forEach(setCardVisible);
    addAll(root, parts.group, tag, ...cards);
    const createCurve = (index: number) => flightCurve(balance, index);
    return {
      balance,
      band: parts.band,
      hit: parts.hit,
      tag,
      cards,
      curves: times(BOX_CAP, createCurve),
      progress: times(BOX_CAP, constant(1)),
      shown: 0,
    };
  };

  const boxes = map(balances(max), createBox);

  const crates = { in: stack(root, "in", -STACK_X, max), out: stack(root, "out", STACK_X, max) };
  const slip = makeSlipCard();
  slip.position.copy(SLIP_AT);
  const tagY = stackTagY(max);
  const tags = {
    in: makeTag(fill(words.stageIn, { n: 0 }), TAG_BACKGROUND.in),
    out: makeTag(fill(words.stageOut, { n: 0 }), TAG_BACKGROUND.out),
    slip: makeTag("⟨0, 0⟩", TAG_BACKGROUND.slip),
  };
  tags.in.position.set(-STACK_X, tagY, TABLE.z - 0.08);
  tags.out.position.set(STACK_X, tagY, TABLE.z - 0.08);
  tags.slip.position.set(0, TABLE.y + 0.24, SLIP_AT.z);

  const screenX = sumiX(max);
  const names = [
    { tag: makeTag(words.sumi, TAG_BACKGROUND.name), at: new THREE.Vector3(screenX, 0.02, SUMI_Z + 0.42) },
    { tag: makeTag(words.wahyu, TAG_BACKGROUND.name), at: new THREE.Vector3(WAHYU_AT.x, 0.02, WAHYU_AT.z + 0.4) },
  ];
  names.forEach(copyPosition);
  addAll(
    root,
    slip,
    tags.in,
    tags.out,
    tags.slip,
    makeSumi(screenX, SUMI_Z),
    makeWahyu(WAHYU_AT),
    ...map(names, "tag")
  );

  const labels = [...map(boxes, "tag"), tags.in, tags.out, tags.slip, ...map(names, "tag")];
  const bounds = new THREE.Box3().setFromPoints([
    ...hallPoints(max),
    ...map(labels, "position"),
    new THREE.Vector3(0, 0, RACK_Z - 0.4),
  ]);
  return { words, crates, slip, tags, boxes, labels, bounds, slipKey: "", slipPop: 1, last: 0 };
}
