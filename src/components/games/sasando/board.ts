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
  const mesh = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), makeRisoMaterial({ color, halftone: 0.35 }))
  );
  if (isHorizontal) mesh.rotation.z = Math.PI / 2;
  return mesh;
};

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

/** The lontar-leaf resonator: blades fanning out behind the frame. */
function resonator(plan: Plan) {
  const { rightX, leftX, topY, bottomY } = plan;
  const group = new THREE.Group();
  const span = rightX - leftX;
  const radius = Math.max(span * 0.62, (topY - bottomY) * 1.1);
  const geometry = new THREE.BoxGeometry(radius * 0.2, radius, 0.04);
  const material = makeRisoMaterial({ color: LEAF, halftone: 0.55 });
  const createBlade = (index: number) => {
    const blade = new THREE.Mesh(geometry, material);
    const angle = (index / 6) * 1.25;
    blade.position.set(Math.sin(angle) * radius * 0.5, Math.cos(angle) * radius * 0.5, 0);
    blade.rotation.z = -angle;
    return blade;
  };
  addAll(group, ...map(range(-6, 7), createBlade));
  group.position.set((leftX + rightX) / 2, bottomY - 0.2, -0.9);
  group.traverse(setNoFrame);
  return shadowed(group, false, true);
}

export function makeBoard(plan: Plan, palette: GamePalette) {
  const { ink, inkSoft, sage, soga, nila } = palette;
  const { stringCount, ghosts, topY, bottomY, leftX, rightX, deltaX, stringPositions, rowY, indexScreenY } = plan;
  const group = new THREE.Group();
  const total = stringCount + ghosts;
  const top = topY + 0.12;
  const bottom = bottomY - 0.12;
  const createMesh = (x: number) => {
    const mesh = rod(top + 0.2, 0.07, BAMBOO, false);
    mesh.position.set(x, (top + 0.2) / 2, 0);
    return mesh;
  };
  const posts = map([leftX - 0.08, rightX + 0.08], createMesh);
  const createRail = (y: number) => {
    const mesh = rod(rightX - leftX + 0.3, 0.05, BAMBOO, true);
    mesh.position.set((leftX + rightX) / 2, y, 0);
    return mesh;
  };
  const rails = map([top, bottom], createRail);
  const foot = makeBlock(rightX - leftX + 0.6, 0.12, 0.5, { color: "#7b4a2c", halftone: 0.4 }, 0.05);
  foot.position.set((leftX + rightX) / 2, 0, 0);
  const geometry = new THREE.CylinderGeometry(0.018, 0.018, top - bottom, 6);
  const createString = (index: number) => {
    const material = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.4, metalness: 0.5, transparent: true });
    const mesh = new THREE.Mesh(geometry, material);
    const hit = pickable(hitBox(deltaX * 0.92, top - bottom + 0.6, 0.5), { turn: index });
    hit.position.y += bottom - 0.3;
    const group = addAll(new THREE.Group(), mesh, index < stringCount ? hit : null);
    group.position.set(stringPositions(index), 0, 0);
    mesh.position.y = (top + bottom) / 2;
    return { group, material, mesh };
  };
  const strings = times(total, createString);
  const createSprite = (index: number) => {
    const sprite = label(String(index), { color: inkSoft, size: SIZE.index });
    sprite.scale.multiplyScalar(plan.textScale);
    sprite.position.set(stringPositions(index), rowY(indexScreenY), 0.05);
    return sprite;
  };
  const index = times(stringCount, createSprite);
  addAll(group, resonator(plan), ...posts, ...rails, foot, ...map(strings, "group"), ...index);

  const tones: Record<StringLook, [string, number]> = {
    heard: [ink, 1],
    waiting: [inkSoft, 0.35],
    ghost: [inkSoft, 0.18],
    good: [sage, 1],
    bad: [soga, 1],
    hover: [nila, 1],
  };
  const setLook = (stringIndex: number, look: StringLook) => {
    const string = strings[stringIndex];
    if (!string) return;
    string.material.color.set(tones[look][0]);
    string.material.opacity = tones[look][1];
    const width = look === "good" || look === "bad" || look === "hover" ? 2.2 : 1;
    string.mesh.scale.set(width, 1, width);
  };
  return { group, setLook, total };
}

export type Board = ReturnType<typeof makeBoard>;
