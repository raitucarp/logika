import * as THREE from "three";
import { map, max } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { BoardSpots } from "./boards";
import { dropObject, label } from "./sprites";

/**
 * The elders' lontar (a palm-leaf board on two posts) and the basket of slips
 * to carve (only in close rounds), placed by the composition. Every slip is
 * its own click target; burned slips stay, struck through and greyed.
 */

const WOOD = "#8a5a36";
const LEAF = "#e2cf9a";

export type SlipStyle = "plain" | "burned" | "carved" | "law";

export interface SlipItem {
  text: string;
  style: SlipStyle;
  pick: Record<string, unknown>;
}

function slipSprite(item: SlipItem, palette: GamePalette, size: number) {
  const look = match(item.style)
    .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.inkSoft }))
    .with("burned", () => ({ color: palette.inkSoft, background: palette.paperDeep, border: palette.paperDeep }))
    .with("carved", () => ({ color: palette.ink, background: palette.paper, border: palette.gold }))
    .with("law", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
    .exhaustive();
  return pickable(label(item.text, { ...look, size }), item.pick);
}

/** A rebuildable stack of slip sprites under `parent`, placed by `spot`. */
function slipStack(parent: THREE.Group, palette: GamePalette, size: number, spot: BoardSpots["spot"]) {
  const held = { key: "", sprites: [] as THREE.Sprite[] };
  const set = (items: SlipItem[]) => {
    const key = JSON.stringify(map(items, (i) => [i.text, i.style]));
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const sprites = map(items, (item) => slipSprite(item, palette, size));
    const widest = max(map(sprites, (s) => s.scale.x)) ?? 0;
    held.sprites = map(sprites, (s, i) => {
      const p = spot(i, items.length, widest);
      s.position.set(p.x, p.y, 0.12);
      s.userData.base = s.scale.clone();
      parent.add(s);
      return s;
    });
  };
  /** The hovered slip grows a little. */
  const highlight = (i: number | null) =>
    held.sprites.forEach((s, j) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(i === j ? 1.15 : 1));
  return { set, highlight };
}

/** A leaf plank on two posts carrying a title and slips, laid out by `at`. */
function makeBoard(at: BoardSpots, color: string, title: THREE.Sprite) {
  const group = new THREE.Group();
  const plank = makeBlock(at.plank.w, at.plank.h, 0.08, { color, halftone: 0.35 }, 0.03);
  plank.position.set(at.plank.x, at.plank.y, 0);
  const tall = at.plank.y + at.plank.h + 0.05;
  const postGeo = new THREE.CylinderGeometry(0.05, 0.06, tall, 6);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set(at.plank.x + (side * at.plank.w) / 2, tall / 2, -0.02);
    return p;
  });
  title.position.set(at.title.x, at.title.y, at.title.z);
  group.add(plank, title, ...posts);
  return group;
}

export function makeLontar(at: BoardSpots, palette: GamePalette, sign: string, size: number) {
  const title = label(sign, { color: palette.paper, background: palette.soga, border: palette.ink, size });
  const group = makeBoard(at, LEAF, title);
  const stack = slipStack(group, palette, size, at.spot);
  return { group, title, setSlips: stack.set, highlight: stack.highlight };
}

/** The basket of slips to carve (close rounds): a second plank. */
export function makeBasket(at: BoardSpots, palette: GamePalette, sign: string, size: number) {
  const title = label(sign, { color: palette.paper, background: palette.gold, border: palette.ink, size });
  const group = makeBoard(at, palette.paperDeep, title);
  const stack = slipStack(group, palette, size, at.spot);
  return { group, setSlips: stack.set, highlight: stack.highlight };
}
