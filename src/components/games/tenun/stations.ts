import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { hitBox, label, retext } from "./sprites";

/**
 * Pieces the player clicks besides the boards: a tool station (a small loom
 * table with its jurus sign), a spool on the rack, and the two counter
 * buttons (Antar to deliver, Urai to undo). Each one bounces when used.
 */

const WOOD = "#8a5a36";
const WOOD_LIGHT = "#b98a5a";

export interface Piece {
  group: THREE.Group;
  /** Small hop when used. */
  bump: () => void;
  setHot: (on: boolean) => void;
  tick: (dt: number, elapsed: number) => void;
}

/** Shared bounce and hover lift for a clickable piece whose visible body is `body`. */
function bouncy(group: THREE.Group, body: THREE.Object3D): Piece {
  const life = { t: 9, hot: false };
  return {
    group,
    bump: () => (life.t = 0),
    setHot: (on) => (life.hot = on),
    tick: (dt) => {
      life.t += dt;
      const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.14 * Math.exp(-life.t * 2);
      const lift = life.hot ? 0.06 : 0;
      body.position.y += (hop + lift - body.position.y) * (1 - Math.exp(-dt * 14));
    },
  };
}

/** A loom table carrying one jurus: the sign (one line, or glyph over name on phones) shows its key, glyph and name. */
export function makeStation(lines: string[], ys: number[], top: string, palette: GamePalette, pick: Record<string, unknown>) {
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const table = makeBlock(1.1, 0.3, 0.72, { color: WOOD_LIGHT, halftone: 0.35 }, 0.06);
  const inlay = makeBlock(0.84, 0.04, 0.48, { color: top, halftone: 0.25 }, 0.04);
  inlay.position.y = 0.33;
  const postGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.5, 6);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-0.42, 0.42], (x) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set(x, 0.55, -0.26);
    return p;
  });
  const beam = makeBlock(0.94, 0.06, 0.08, { color: WOOD, halftone: 0.3 }, 0.02);
  beam.position.set(0, 0.78, -0.26);
  body.add(table, inlay, beam, ...posts);
  const signs = map(lines, (text, i) => {
    const sign = label(text, { color: palette.paper, background: palette.ink, border: top, size: 0.28 });
    sign.position.y = ys[i] ?? 1.12;
    return sign;
  });
  // Low hit volume: the signs answer clicks themselves, so the box never covers the bench pegs behind.
  group.add(body, ...signs, hitBox(1.3, 0.95, 0.95));
  return bouncy(group, body);
}

/** A spool of thread on the rack, wound in its ink, with its name (above it, or beside it when spools stand one behind another). */
export function makeSpool(id: string, ink: string, palette: GamePalette, tagAt: { x: number; y: number }) {
  const group = pickable(new THREE.Group(), { spool: id });
  const body = new THREE.Group();
  const flangeGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 16);
  const flangeMat = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const flanges = map([0.03, 0.55], (y) => {
    const f = shadowed(new THREE.Mesh(flangeGeo, flangeMat));
    f.position.y = y;
    return f;
  });
  const wound = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.46, 16), makeRisoMaterial({ color: ink, halftone: 0.45 })));
  wound.position.y = 0.29;
  body.add(wound, ...flanges);
  const tag = label(id, { color: palette.ink, background: palette.paper, border: ink, size: 0.32 });
  tag.position.set(tagAt.x, tagAt.y, 0);
  group.add(body, tag, hitBox(0.7, 0.75, 0.6));
  const piece = bouncy(group, body);
  return {
    ...piece,
    tick: (dt: number, elapsed: number) => {
      piece.tick(dt, elapsed);
      wound.rotation.y = elapsed * 0.6;
    },
  };
}

/** A counter button: a low chest with a bold sign (Antar, Urai). */
export function makeButton(text: string, color: string, palette: GamePalette, pick: Record<string, unknown>) {
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const chest = makeBlock(1.0, 0.36, 0.62, { color, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1.06, 0.08, 0.68, { color: WOOD, halftone: 0.3 }, 0.04);
  lid.position.y = 0.38;
  body.add(chest, lid);
  const opts = { color: palette.paper, background: color, border: palette.ink, size: 0.3 };
  const sign = label(text, opts);
  sign.position.y = 0.86;
  group.add(body, sign, hitBox(1.2, 1.15, 0.85));
  return { ...bouncy(group, body), sign, setText: (t: string) => retext(sign, t, opts) };
}

/** The rack the spools stand on (a column on wide screens, a row on phones), with its sign. */
export function makeRack(w: number, d: number, sign: { y: number; z: number }, text: string, palette: GamePalette) {
  const group = new THREE.Group();
  const shelf = makeBlock(w, 0.12, d, { color: WOOD, halftone: 0.35 }, 0.05);
  const tag = label(text, { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.28 });
  tag.position.set(0, sign.y, sign.z);
  group.add(shelf, tag);
  return group;
}
