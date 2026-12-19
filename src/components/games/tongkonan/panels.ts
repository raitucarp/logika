import * as THREE from "three";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { hitBox } from "./sprites";
import type { Textures } from "./textures";

/**
 * The two carved square panels. Each is a unit panel scaled to its side,
 * with a carved top of n × n tiles (plain, or paired as dominoes), halving
 * lines for the pairing, and a pose it glides to (waiting beside the floor,
 * laid in a corner, or lifted). Panel A is red with a yellow sun, panel B
 * black with yellow lines, so the two read apart without colour as well
 * (the dark one always lies on top).
 */

export interface PanelPose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly s: number;
}

const LOOKS = {
  a: { body: "#8f3122", base: "#a8402c", line: "#2b1d16", carve: "#e8c45a" },
  b: { body: "#221c19", base: "#2f2925", line: "#d9c08a", carve: "#e8c45a" },
};
export const THICK = 0.1;

interface PanelLife {
  target: PanelPose | null;
  tiles: string;
  bump: number;
}

function makePanel(id: "a" | "b", palette: GamePalette, textures: Textures) {
  const look = LOOKS[id];
  const group = pickable(new THREE.Group(), { panel: id });
  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1, THICK, 1), makeRisoMaterial({ color: look.body, halftone: 0.3 })));
  body.position.y = THICK / 2;
  const topMat = makeRisoMaterial({ color: "#ffffff", halftone: 0.1 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = THICK + 0.002;
  const lineMat = new THREE.MeshBasicMaterial({ color: palette.gold });
  const lines = [0, 1].map((index) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.035), lineMat);
    mesh.position.y = THICK + 0.012;
    mesh.rotation.y = (index * Math.PI) / 2;
    mesh.visible = false;
    return mesh;
  });
  addAll(group, body, top, ...lines, hitBox(1, 0.25, 1));
  group.visible = false;
  const now = { x: 0, y: 0, z: 0, s: 1 };
  const life: PanelLife = { target: null, tiles: "", bump: 0 };

  const setTiles = (n: number, hasPairs: boolean) => {
    const key = `${n}|${hasPairs}`;
    if (key === life.tiles) return;
    life.tiles = key;
    topMat.map = textures.get(n, { base: look.base, line: look.line, carve: look.carve, hasPairs, odd: palette.gold });
    topMat.needsUpdate = true;
  };
  /** Glide to a pose (or vanish); `snap` jumps there at once. */
  const setPose = (pose: PanelPose | null, shouldSnap = false) => {
    const wasPresent = group.visible;
    life.target = pose;
    group.visible = pose !== null;
    if (pose && (shouldSnap || !wasPresent)) Object.assign(now, pose);
  };
  const setLines = (isOn: boolean) => lines.forEach((line) => (line.visible = isOn));
  /** A short hop (a refused corner). */
  const bump = () => (life.bump = 0.45);

  const tick = (deltaSeconds: number) => {
    const { target } = life;
    if (!target) return;
    const a = 1 - Math.exp(-deltaSeconds * 9);
    now.x += (target.x - now.x) * a;
    now.y += (target.y - now.y) * a;
    now.z += (target.z - now.z) * a;
    now.s += (target.s - now.s) * a;
    life.bump = Math.max(0, life.bump - deltaSeconds);
    const lift = Math.hypot(target.x - now.x, target.z - now.z) > 0.05 ? 0.35 : 0;
    group.position.set(now.x, now.y + lift + Math.sin(life.bump * 14) * life.bump * 0.6, now.z);
    group.scale.set(now.s, 1, now.s);
  };
  return { id, group, setTiles, setPose, setLines, bump, tick };
}

export type Panel = ReturnType<typeof makePanel>;

export function makePanels(palette: GamePalette, textures: Textures) {
  const panel = makePanel("a", palette, textures);
  const b = makePanel("b", palette, textures);
  const group = addAll(new THREE.Group(), panel.group, b.group);
  return { group, a: panel, b, tick: (deltaSeconds: number) => [panel, b].forEach(({ tick }) => tick(deltaSeconds)) };
}

export type Panels = ReturnType<typeof makePanels>;
