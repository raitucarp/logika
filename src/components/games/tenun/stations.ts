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
  readonly group: THREE.Group;
  /** Small hop when used. */
  readonly bump: () => void;
  readonly setHot: (isOn: boolean) => void;
  readonly tick: (deltaSeconds: number, elapsed: number) => void;
}

/** Shared bounce and hover lift for a clickable piece whose visible body is `body`. */
function bouncy(group: THREE.Group, body: THREE.Object3D): Piece {
  const { position } = body;
  const life = { age: 9, isHot: false };
  return {
    group,
    bump: () => (life.age = 0),
    setHot: (isOn) => (life.isHot = isOn),
    tick: (deltaSeconds) => {
      life.age += deltaSeconds;
      const hop = Math.sin(Math.min(life.age * 9, Math.PI)) * 0.14 * Math.exp(-life.age * 2);
      const lift = life.isHot ? 0.06 : 0;
      position.y += (hop + lift - position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

/** A loom table carrying one jurus: the sign (one line, or glyph over name on phones) shows its key, glyph and name. */
export function makeStation(
  lines: string[],
  yValues: number[],
  top: string,
  palette: GamePalette,
  pick: Record<string, unknown>
) {
  const { paper, ink } = palette;
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const table = makeBlock(1.1, 0.3, 0.72, { color: WOOD_LIGHT, halftone: 0.35 }, 0.06);
  const inlay = makeBlock(0.84, 0.04, 0.48, { color: top, halftone: 0.25 }, 0.04);
  inlay.position.y = 0.33;
  const postGeometry = new THREE.CylinderGeometry(0.035, 0.04, 0.5, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createMesh = (x: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set(x, 0.55, -0.26);
    return mesh;
  };
  const posts = map([-0.42, 0.42], createMesh);
  const beam = makeBlock(0.94, 0.06, 0.08, { color: WOOD, halftone: 0.3 }, 0.02);
  beam.position.set(0, 0.78, -0.26);
  body.add(table, inlay, beam, ...posts);
  const createSign = (text: string, index: number) => {
    const sign = label(text, { color: paper, background: ink, border: top, size: 0.28 });
    sign.position.y = yValues[index] ?? 1.12;
    return sign;
  };
  const signs = map(lines, createSign);
  // Low hit volume: the signs answer clicks themselves, so the box never covers the bench pegs behind.
  group.add(body, ...signs, hitBox(1.3, 0.95, 0.95));
  return bouncy(group, body);
}

interface TagAt {
  readonly x: number;
  readonly y: number;
}

/** A spool of thread on the rack, wound in its ink, with its name (above it, or beside it when spools stand one behind another). */
export function makeSpool(id: string, ink: string, palette: GamePalette, tagAt: TagAt) {
  const group = pickable(new THREE.Group(), { spool: id });
  const body = new THREE.Group();
  const flangeGeometry = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 16);
  const flangeMaterial = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const createFlange = (y: number) => {
    const mesh = shadowed(new THREE.Mesh(flangeGeometry, flangeMaterial));
    mesh.position.y = y;
    return mesh;
  };
  const flanges = map([0.03, 0.55], createFlange);
  const wound = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.46, 16), makeRisoMaterial({ color: ink, halftone: 0.45 }))
  );
  wound.position.y = 0.29;
  body.add(wound, ...flanges);
  const tag = label(id, { color: palette.ink, background: palette.paper, border: ink, size: 0.32 });
  tag.position.set(tagAt.x, tagAt.y, 0);
  group.add(body, tag, hitBox(0.7, 0.75, 0.6));
  const piece = bouncy(group, body);
  return {
    ...piece,
    tick: (deltaSeconds: number, elapsed: number) => {
      piece.tick(deltaSeconds, elapsed);
      wound.rotation.y = elapsed * 0.6;
    },
  };
}

/** A counter button: a low chest with a bold sign (Antar, Urai). */
export function makeButton(text: string, color: string, palette: GamePalette, pick: Record<string, unknown>) {
  const { paper, ink } = palette;
  const group = pickable(new THREE.Group(), pick);
  const body = new THREE.Group();
  const chest = makeBlock(1.0, 0.36, 0.62, { color, halftone: 0.35 }, 0.07);
  const lid = makeBlock(1.06, 0.08, 0.68, { color: WOOD, halftone: 0.3 }, 0.04);
  lid.position.y = 0.38;
  body.add(chest, lid);
  const options = { color: paper, background: color, border: ink, size: 0.3 };
  const sign = label(text, options);
  sign.position.y = 0.86;
  group.add(body, sign, hitBox(1.2, 1.15, 0.85));
  return { ...bouncy(group, body), sign, setText: (text: string) => retext(sign, text, options) };
}

interface Sign {
  readonly y: number;
  readonly z: number;
}

/** The rack the spools stand on (a column on wide screens, a row on phones), with its sign. */
export function makeRack(width: number, depth: number, sign: Sign, text: string, palette: GamePalette) {
  const { paper, nila, ink } = palette;
  const group = new THREE.Group();
  const shelf = makeBlock(width, 0.12, depth, { color: WOOD, halftone: 0.35 }, 0.05);
  const tag = label(text, { color: paper, background: nila, border: ink, size: 0.28 });
  tag.position.set(0, sign.y, sign.z);
  group.add(shelf, tag);
  return group;
}
