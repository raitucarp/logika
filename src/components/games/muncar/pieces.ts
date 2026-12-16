import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { worldOf } from "./geo";
import type { Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import { fill, slipText } from "./text";
import type { Labels, Slip, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The fixed pieces of a level: stall pads (a woven mat with its slip on a
 * low sign: gold while open, green with a tick shape when an honest crate
 * stands on it, red when a corrected crate does), hall pillars, the
 * multiplying machines (a scale with its factor on a sign), and the far
 * stalls beyond the window, each at the end of its class's diagonal aisle.
 */

export type PadLook = "open" | "done" | "inked";

function makePad(at: Slip, text: string, palette: GamePalette, k: number) {
  const group = new THREE.Group();
  group.position.copy(worldOf(at));
  const mat = makeBlock(0.86, 0.03, 0.86, { color: palette.gold, halftone: 0.3 }, 0.05);
  const border = makeBlock(0.5, 0.035, 0.5, { color: palette.paperDeep, halftone: 0.2 }, 0.04);
  border.rotation.y = Math.PI / 4;
  const style = { color: palette.ink, background: palette.paperDeep, border: palette.gold, size: 0.3 };
  const sign = label(text, style, k);
  sign.position.y = 0.25 + 0.2 * k;
  sign.renderOrder = 6;
  addAll(group, mat, border);
  group.add(sign);
  const life = { look: "" as PadLook | "", covered: false };
  const setLook = (look: PadLook, covered: boolean) => {
    if (look === life.look && covered === life.covered) return;
    Object.assign(life, { look, covered });
    const colour = look === "done" ? palette.sage : look === "inked" ? palette.soga : palette.gold;
    (mat.material as THREE.MeshStandardMaterial).color.set(colour);
    border.rotation.y = look === "done" ? 0 : Math.PI / 4;
    retext(sign, text, { ...style, border: colour });
    sign.visible = !covered;
  };
  return { group, setLook };
}

function makePillar(at: Slip, palette: GamePalette) {
  const group = new THREE.Group();
  group.position.copy(worldOf(at));
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.95, 10), makeRisoMaterial({ color: "#bdb3a1", halftone: 0.4 })));
  post.position.y = 0.47;
  const band = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 10), makeRisoMaterial({ color: palette.nila, halftone: 0.3 })));
  band.position.y = 0.2;
  addAll(group, post, band);
  return group;
}

function makeMachine(at: Slip, text: string, palette: GamePalette, k: number) {
  const group = new THREE.Group();
  group.position.copy(worldOf(at));
  const base = makeBlock(0.8, 0.3, 0.8, { color: palette.inkSoft, halftone: 0.35 }, 0.06);
  const pan = makeBlock(0.62, 0.08, 0.62, { color: "#c8ccd0", halftone: 0.2, metalness: 0.5, roughness: 0.4 }, 0.05);
  pan.position.y = 0.42;
  const stem = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 6), makeRisoMaterial({ color: palette.ink })));
  stem.position.y = 0.36;
  const sign = label(text, { color: palette.paper, background: palette.ink, border: palette.gold, size: 0.3 }, k);
  sign.position.y = 0.9 + 0.12 * k;
  addAll(group, base, stem, pan, sign);
  return group;
}

function makeFarStall(at: Slip, y: number, text: string, i: number, palette: GamePalette, k: number) {
  const group = pickable(new THREE.Group(), { far: i });
  group.position.copy(worldOf(at));
  const table = makeBlock(0.9, 0.35, 0.9, { color: "#8a5a32", halftone: 0.35 }, 0.05);
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.35, 4), makeRisoMaterial({ color: palette.soga, halftone: 0.4 })));
  roof.position.y = 1.0;
  roof.rotation.y = Math.PI / 4;
  const poles = map([[-0.35, -0.35], [0.35, 0.35], [-0.35, 0.35], [0.35, -0.35]], ([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 5), makeRisoMaterial({ color: "#5a3a22" }));
    p.position.set(x, 0.42, z);
    return p;
  });
  const style = { color: palette.ink, background: palette.paper, border: palette.soga, size: 0.3 };
  const sign = label(text, style, k);
  sign.position.y = y;
  addAll(group, table, ...poles, roof, sign, hitBox(1, 1.3, 1));
  const setFilled = (on: boolean) => retext(sign, on ? `${text} ✓` : text, { ...style, border: on ? palette.sage : palette.soga });
  return { group, setFilled };
}

export function buildPieces(spec: Spec, labels: Labels, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const pads = map(spec.pads ?? [], (p) => makePad(p, slipText(labels, p), palette, plan.k));
  const pillars = map(spec.pillars ?? [], (p) => makePillar(p, palette));
  const machines = map(spec.machines ?? [], (m) => makeMachine(m.at, fill(labels.machineSign, { s: slipText(labels, m.by) }), palette, plan.k));
  const far = map(spec.far ?? [], (f, i) => makeFarStall(plan.far[i].at, plan.far[i].y, fill(labels.farSign, { s: slipText(labels, f) }), i, palette, plan.k));
  addAll(group, ...map(pads, "group"), ...pillars, ...machines, ...map(far, "group"));
  return { group, pads, far };
}

export type Pieces = ReturnType<typeof buildPieces>;
