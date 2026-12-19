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

const rod = (length: number, radius: number, color: string, isHorizontal: boolean) => {
  const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), makeRisoMaterial({ color, halftone: 0.35 })));
  if (isHorizontal) mesh.rotation.z = Math.PI / 2;
  return mesh;
};

/** The lontar-leaf resonator: blades fanning out behind the frame. */
function resonator(plan: Plan) {
  const { xR, xL, yT, yB } = plan;
  const group = new THREE.Group();
  const span = xR - xL;
  const radius = Math.max(span * 0.62, (yT - yB) * 1.1);
  const geometry = new THREE.BoxGeometry(radius * 0.2, radius, 0.04);
  const material = makeRisoMaterial({ color: LEAF, halftone: 0.55 });
  addAll(group, ...map(range(-6, 7), (index) => {
    const blade = new THREE.Mesh(geometry, material);
    const a = (index / 6) * 1.25;
    blade.position.set(Math.sin(a) * radius * 0.5, Math.cos(a) * radius * 0.5, 0);
    blade.rotation.z = -a;
    return blade;
  }));
  group.position.set((xL + xR) / 2, yB - 0.2, -0.9);
  group.traverse(({ userData }) => (userData.noFrame = true));
  return shadowed(group, false, true);
}

export function makeBoard(plan: Plan, palette: GamePalette) {
  const { ink, inkSoft, sage, soga, nila } = palette;
  const { W, ghosts, yT, yB, xL, xR, dx, xs, rowY, indexSy } = plan;
  const group = new THREE.Group();
  const total = W + ghosts;
  const top = yT + 0.12;
  const bottom = yB - 0.12;
  const posts = map([xL - 0.08, xR + 0.08], (x) => {
    const mesh = rod(top + 0.2, 0.07, BAMBOO, false);
    mesh.position.set(x, (top + 0.2) / 2, 0);
    return mesh;
  });
  const rails = map([top, bottom], (y) => {
    const mesh = rod(xR - xL + 0.3, 0.05, BAMBOO, true);
    mesh.position.set((xL + xR) / 2, y, 0);
    return mesh;
  });
  const foot = makeBlock(xR - xL + 0.6, 0.12, 0.5, { color: "#7b4a2c", halftone: 0.4 }, 0.05);
  foot.position.set((xL + xR) / 2, 0, 0);
  const geometry = new THREE.CylinderGeometry(0.018, 0.018, top - bottom, 6);
  const strings = times(total, (n) => {
    const material = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.4, metalness: 0.5, transparent: true });
    const mesh = new THREE.Mesh(geometry, material);
    const hit = pickable(hitBox(dx * 0.92, top - bottom + 0.6, 0.5), { turn: n });
    hit.position.y += bottom - 0.3;
    const group = addAll(new THREE.Group(), mesh, n < W ? hit : null);
    group.position.set(xs(n), 0, 0);
    mesh.position.y = (top + bottom) / 2;
    return { group, mat: material, mesh };
  });
  const index = times(W, (n) => {
    const sprite = label(String(n), { color: inkSoft, size: SIZE.index });
    sprite.scale.multiplyScalar(plan.k);
    sprite.position.set(xs(n), rowY(indexSy), 0.05);
    return sprite;
  });
  addAll(group, resonator(plan), ...posts, ...rails, foot, ...map(strings, "group"), ...index);

  const tones: Record<StringLook, [string, number]> = {
    heard: [ink, 1], waiting: [inkSoft, 0.35], ghost: [inkSoft, 0.18],
    good: [sage, 1], bad: [soga, 1], hover: [nila, 1],
  };
  const setLook = (n: number, look: StringLook) => {
    const string = strings[n];
    if (!string) return;
    string.mat.color.set(tones[look][0]);
    string.mat.opacity = tones[look][1];
    const width = look === "good" || look === "bad" || look === "hover" ? 2.2 : 1;
    string.mesh.scale.set(width, 1, width);
  };
  return { group, setLook, total };
}

export type Board = ReturnType<typeof makeBoard>;
