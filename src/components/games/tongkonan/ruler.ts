import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeMark, type MarkObject } from "./mark";
import { type RulerPlan } from "./plan";
import { BEAM_Y, PEG_TOP, SIZE } from "./plan-sizes";
import { dropObject, hitBox, label, retext } from "./sprites";

/**
 * The bamboo ruler on two trestles: the beam with its nodes, "…" at both
 * ends (the line goes on), the fraction marks (made on demand, see
 * `mark.ts`), the gold peg of the real line with its label in front, and
 * the diagonal of a unit panel laid along the beam, a red cord whose end is
 * the gap point.
 */

const BAMBOO = "#c9a85a";
const NODE = "#9c7e3c";
const CORD = "#7a2418";

const createNode = (index: number) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.112, 0.112, 0.05, 14),
    makeRisoMaterial({ color: NODE, halftone: 0.3 })
  );
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(index * 1.2 + 0.6, BEAM_Y, 0);
  return mesh;
};

export function makeRulerZone(plan: RulerPlan, palette: GamePalette, dots: string) {
  const { inkSoft, ink } = palette;
  const { rulerLength } = plan;
  const group = new THREE.Group();
  const span = rulerLength + 0.9;
  const beam = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, span, 14), makeRisoMaterial({ color: BAMBOO, halftone: 0.3 }))
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.y = BEAM_Y;
  const nodes = map(range(-Math.floor(span / 2.4), Math.floor(span / 2.4) + 1), createNode);
  const createTrestle = (side: number) => {
    const block = makeBlock(0.16, BEAM_Y - 0.08, 0.7, { color: "#5e3d24", halftone: 0.35 }, 0.04);
    block.position.set((side * rulerLength) / 3, 0, 0);
    return block;
  };
  const trestles = map([-1, 1], createTrestle);
  const beamHit = pickable(new THREE.Group(), { beam: true });
  const otherMesh = hitBox(rulerLength, 0.5, 0.7);
  otherMesh.position.y = BEAM_Y - 0.05;
  beamHit.add(otherMesh);
  const createSprite = (side: number) => {
    const sprite = label(dots, { color: inkSoft, size: SIZE.mark });
    sprite.scale.multiplyScalar(plan.textScale);
    sprite.position.set(side * plan.ends, BEAM_Y + 0.1, 0);
    return sprite;
  };
  const ends = map([-1, 1], createSprite);

  const goldPeg = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, PEG_TOP - BEAM_Y + 0.1, 16),
      makeRisoMaterial({ color: palette.gold, halftone: 0.15, emissive: palette.gold, emissiveIntensity: 0.25 })
    )
  );
  goldPeg.position.y = (PEG_TOP + BEAM_Y) / 2 + 0.05;
  const goldStyle = { color: ink, background: palette.gold, border: ink, size: SIZE.mark };
  const goldSign = label(" ", goldStyle);
  goldSign.scale.multiplyScalar(plan.textScale);
  goldSign.userData.k = plan.textScale;
  goldSign.position.set(0, plan.gold.y, plan.gold.z);
  const goldRing = makeMarker(palette.gold, 0.4);
  const gold = addAll(new THREE.Group(), goldPeg, goldSign, goldRing);
  gold.visible = false;
  const cord = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.05), makeRisoMaterial({ color: CORD, halftone: 0.2 }));
  cord.position.set(0, BEAM_Y - 0.02, 0.16);
  cord.visible = false;

  const marks = new Map<string, MarkObject>();
  const markGroup = new THREE.Group();
  addAll(group, beam, ...nodes, ...trestles, beamHit, ...ends, gold, cord, markGroup);
  const shown = { gold: "" };

  /** The mark object of an id (made on first use). */
  const mark = (id: string, text: string) => {
    const hit = marks.get(id);
    if (hit) return hit;
    const mark = makeMark(id, text, plan, palette);
    markGroup.add(mark.group);
    marks.set(id, mark);
    return mark;
  };
  /** Hide (and later free) marks that are no longer drawn. */
  const keepOnly = (ids: string[]) => {
    const dropMissingMark = ({ group }: MarkObject, id: string) => {
      if (ids.includes(id)) return;
      dropObject(group);
      marks.delete(id);
    };
    return marks.forEach(dropMissingMark);
  };
  const setGold = (x: number | null, text: string) => {
    gold.visible = x !== null;
    if (x === null) return;
    gold.position.x = x;
    if (text !== shown.gold) {
      shown.gold = text;
      retext(goldSign, text, goldStyle);
    }
  };
  /** The diagonal laid from beyond the left end to x (or hidden). */
  const setCord = (x: number | null) => {
    cord.visible = x !== null;
    if (x === null) return;
    const from = -plan.ends;
    cord.scale.x = Math.max(0.01, x - from);
    cord.position.x = (x + from) / 2;
  };
  return { group, marks, mark, keepOnly, setGold, setCord };
}

export type RulerZone = ReturnType<typeof makeRulerZone>;
