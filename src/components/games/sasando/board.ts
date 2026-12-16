import * as THREE from "three";
import { map, range, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";

/**
 * The tuning frame: two bamboo posts, a top and a bottom rail, one string
 * per turn of the peg (and two fading strings after them: the tuning goes
 * on), the turn numbers under the strings, and a fan of lontar leaves
 * behind, the resonator of a sasando. Every string carries a generous hit
 * box, so a click anywhere near it picks that turn.
 */

const BAMBOO = "#c9a85c";
const LEAF = "#b89b5e";

export type StringLook = "heard" | "waiting" | "ghost" | "good" | "bad" | "hover";

const rod = (len: number, r: number, color: string, horizontal: boolean) => {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), makeRisoMaterial({ color, halftone: 0.35 })));
  if (horizontal) m.rotation.z = Math.PI / 2;
  return m;
};

/** The lontar-leaf resonator: blades fanning out behind the frame. */
function resonator(plan: Plan) {
  const group = new THREE.Group();
  const span = plan.xR - plan.xL;
  const radius = Math.max(span * 0.62, (plan.yT - plan.yB) * 1.1);
  const geo = new THREE.BoxGeometry(radius * 0.2, radius, 0.04);
  const mat = makeRisoMaterial({ color: LEAF, halftone: 0.55 });
  addAll(group, ...map(range(-6, 7), (i) => {
    const blade = new THREE.Mesh(geo, mat);
    const a = (i / 6) * 1.25;
    blade.position.set(Math.sin(a) * radius * 0.5, Math.cos(a) * radius * 0.5, 0);
    blade.rotation.z = -a;
    return blade;
  }));
  group.position.set((plan.xL + plan.xR) / 2, plan.yB - 0.2, -0.9);
  group.traverse((o) => (o.userData.noFrame = true));
  return shadowed(group, false, true);
}

export function makeBoard(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const total = plan.W + plan.ghosts;
  const top = plan.yT + 0.12;
  const bottom = plan.yB - 0.12;
  const posts = map([plan.xL - 0.08, plan.xR + 0.08], (x) => {
    const p = rod(top + 0.2, 0.07, BAMBOO, false);
    p.position.set(x, (top + 0.2) / 2, 0);
    return p;
  });
  const rails = map([top, bottom], (y) => {
    const r = rod(plan.xR - plan.xL + 0.3, 0.05, BAMBOO, true);
    r.position.set((plan.xL + plan.xR) / 2, y, 0);
    return r;
  });
  const foot = makeBlock(plan.xR - plan.xL + 0.6, 0.12, 0.5, { color: "#7b4a2c", halftone: 0.4 }, 0.05);
  foot.position.set((plan.xL + plan.xR) / 2, 0, 0);
  const geo = new THREE.CylinderGeometry(0.018, 0.018, top - bottom, 6);
  const strings = times(total, (n) => {
    const mat = new THREE.MeshStandardMaterial({ color: palette.ink, roughness: 0.4, metalness: 0.5, transparent: true });
    const s = new THREE.Mesh(geo, mat);
    const hit = pickable(hitBox(plan.dx * 0.92, top - bottom + 0.6, 0.5), { turn: n });
    hit.position.y += bottom - 0.3;
    const g = addAll(new THREE.Group(), s, n < plan.W ? hit : null);
    g.position.set(plan.xs(n), 0, 0);
    s.position.y = (top + bottom) / 2;
    return { group: g, mat, mesh: s };
  });
  const index = times(plan.W, (n) => {
    const t = label(String(n), { color: palette.inkSoft, size: SIZE.index });
    t.scale.multiplyScalar(plan.k);
    t.position.set(plan.xs(n), plan.rowY(plan.indexSy), 0.05);
    return t;
  });
  addAll(group, resonator(plan), ...posts, ...rails, foot, ...map(strings, "group"), ...index);

  const tones: Record<StringLook, [string, number]> = {
    heard: [palette.ink, 1], waiting: [palette.inkSoft, 0.35], ghost: [palette.inkSoft, 0.18],
    good: [palette.sage, 1], bad: [palette.soga, 1], hover: [palette.nila, 1],
  };
  const setLook = (n: number, look: StringLook) => {
    const s = strings[n];
    if (!s) return;
    s.mat.color.set(tones[look][0]);
    s.mat.opacity = tones[look][1];
    const w = look === "good" || look === "bad" || look === "hover" ? 2.2 : 1;
    s.mesh.scale.set(w, 1, w);
  };
  return { group, setLook, total };
}

export type Board = ReturnType<typeof makeBoard>;
