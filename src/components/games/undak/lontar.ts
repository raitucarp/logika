import * as THREE from "three";
import { floor, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { slipColumns, slipSpot, SLIP_DY, SLIP_ROWS, SLIP_TOP, YARD_Z, type Extents } from "./layout";
import { dropObject, label } from "./sprites";

/**
 * The elders' lontar (a palm-leaf board on two posts, left of the punden)
 * and the basket of slips to carve (right, only in close rounds). Every slip
 * is its own click target; burned slips stay, struck through and greyed.
 */

const WOOD = "#8a5a36";
const LEAF = "#e2cf9a";
const BASKET_ROWS = 4;

export type SlipStyle = "plain" | "burned" | "carved" | "law";

export interface SlipItem {
  text: string;
  style: SlipStyle;
  pick: Record<string, unknown>;
}

function slipSprite(item: SlipItem, palette: GamePalette, ui: number) {
  const look = match(item.style)
    .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.inkSoft }))
    .with("burned", () => ({ color: palette.inkSoft, background: palette.paperDeep, border: palette.paperDeep }))
    .with("carved", () => ({ color: palette.ink, background: palette.paper, border: palette.gold }))
    .with("law", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
    .exhaustive();
  return pickable(label(item.text, { ...look, size: 0.24 * ui }), item.pick);
}

/** A rebuildable stack of slip sprites under `parent`, placed by `spot`. */
function slipStack(parent: THREE.Group, palette: GamePalette, ui: number, spot: (i: number, n: number) => { x: number; y: number }) {
  const held = { key: "", sprites: [] as THREE.Sprite[] };
  const set = (items: SlipItem[]) => {
    const key = JSON.stringify(map(items, (i) => [i.text, i.style]));
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    held.sprites = map(items, (item, i) => {
      const s = slipSprite(item, palette, ui);
      const p = spot(i, items.length);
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

export function makeLontar(ext: Extents, palette: GamePalette, sign: string, ui = 1) {
  const group = new THREE.Group();
  group.position.set(ext.lontarX, 0, 0.7);
  const width = slipColumns(ext.slips) * 1.5 + 0.3;
  const height = SLIP_ROWS * SLIP_DY + 0.35;
  const plank = makeBlock(width, height, 0.08, { color: LEAF, halftone: 0.35 }, 0.03);
  plank.position.y = SLIP_TOP - height + 0.25;
  const postGeo = new THREE.CylinderGeometry(0.05, 0.06, SLIP_TOP + 0.3, 6);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * width) / 2, (SLIP_TOP + 0.3) / 2, -0.02);
    return p;
  });
  const title = label(sign, { color: palette.paper, background: palette.soga, border: palette.ink, size: 0.26 * ui });
  title.position.y = SLIP_TOP + 0.5;
  group.add(plank, title, ...posts);
  const stack = slipStack(group, palette, ui, (i, n) => slipSpot(i, n, 0));
  return { group, setSlips: stack.set, highlight: stack.highlight };
}

export function makeBasket(ext: Extents, palette: GamePalette, sign: string, ui = 1) {
  const group = new THREE.Group();
  group.position.set(ext.gongX - 0.1, 0, YARD_Z + 0.7);
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.4, 14, 1, true), makeRisoMaterial({ color: palette.clay, halftone: 0.5 })));
  body.position.y = 0.2;
  const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 18), makeRisoMaterial({ color: WOOD })));
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.4;
  const title = label(sign, { color: palette.paper, background: palette.gold, border: palette.ink, size: 0.24 * ui });
  title.position.y = 0.62;
  group.add(body, rim, title);
  const stack = slipStack(group, palette, ui, (i, n) => {
    const cols = Math.max(1, Math.ceil(n / BASKET_ROWS));
    return { x: (floor(i / BASKET_ROWS) - (cols - 1) / 2) * 1.45, y: 0.98 + (i % BASKET_ROWS) * 0.32 };
  });
  return { group, setSlips: stack.set, highlight: stack.highlight };
}
