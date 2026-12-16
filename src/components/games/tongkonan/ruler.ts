import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeMark, type MarkObj } from "./mark";
import { BEAM_Y, PEG_TOP, SIZE, type RulerPlan } from "./plan";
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

export function makeRulerZone(plan: RulerPlan, palette: GamePalette, dots: string) {
  const group = new THREE.Group();
  const span = plan.L + 0.9;
  const beam = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, span, 14), makeRisoMaterial({ color: BAMBOO, halftone: 0.3 })));
  beam.rotation.z = Math.PI / 2;
  beam.position.y = BEAM_Y;
  const nodes = map(range(-Math.floor(span / 2.4), Math.floor(span / 2.4) + 1), (i) => {
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.05, 14), makeRisoMaterial({ color: NODE, halftone: 0.3 }));
    n.rotation.z = Math.PI / 2;
    n.position.set(i * 1.2 + 0.6, BEAM_Y, 0);
    return n;
  });
  const trestles = map([-1, 1], (s) => {
    const t = makeBlock(0.16, BEAM_Y - 0.08, 0.7, { color: "#5e3d24", halftone: 0.35 }, 0.04);
    t.position.set((s * plan.L) / 3, 0, 0);
    return t;
  });
  const beamHit = pickable(new THREE.Group(), { beam: true });
  const hb = hitBox(plan.L, 0.5, 0.7);
  hb.position.y = BEAM_Y - 0.05;
  beamHit.add(hb);
  const ends = map([-1, 1], (s) => {
    const d = label(dots, { color: palette.inkSoft, size: SIZE.mark });
    d.scale.multiplyScalar(plan.k);
    d.position.set(s * plan.ends, BEAM_Y + 0.1, 0);
    return d;
  });

  const goldPeg = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, PEG_TOP - BEAM_Y + 0.1, 16), makeRisoMaterial({ color: palette.gold, halftone: 0.15, emissive: palette.gold, emissiveIntensity: 0.25 })));
  goldPeg.position.y = (PEG_TOP + BEAM_Y) / 2 + 0.05;
  const goldStyle = { color: palette.ink, background: palette.gold, border: palette.ink, size: SIZE.mark };
  const goldSign = label(" ", goldStyle);
  goldSign.scale.multiplyScalar(plan.k);
  goldSign.userData.k = plan.k;
  goldSign.position.set(0, plan.gold.y, plan.gold.z);
  const goldRing = makeMarker(palette.gold, 0.4);
  const gold = addAll(new THREE.Group(), goldPeg, goldSign, goldRing);
  gold.visible = false;
  const cord = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.05), makeRisoMaterial({ color: CORD, halftone: 0.2 }));
  cord.position.set(0, BEAM_Y - 0.02, 0.16);
  cord.visible = false;

  const marks = new Map<string, MarkObj>();
  const markGroup = new THREE.Group();
  addAll(group, beam, ...nodes, ...trestles, beamHit, ...ends, gold, cord, markGroup);
  const shown = { gold: "" };

  /** The mark object of an id (made on first use). */
  const mark = (id: string, text: string) => {
    const hit = marks.get(id);
    if (hit) return hit;
    const m = makeMark(id, text, plan, palette);
    markGroup.add(m.group);
    marks.set(id, m);
    return m;
  };
  /** Hide (and later free) marks that are no longer drawn. */
  const keepOnly = (ids: string[]) =>
    marks.forEach((m, id) => {
      if (ids.includes(id)) return;
      dropObject(m.group);
      marks.delete(id);
    });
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
