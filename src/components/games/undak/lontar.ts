import * as THREE from "three";
import { map, max } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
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
  readonly text: string;
  readonly style: SlipStyle;
  readonly pick: Record<string, unknown>;
}

function slipSprite(item: SlipItem, palette: GamePalette, size: number) {
  const { ink, paper, inkSoft, paperDeep, gold, nila } = palette;
  const { style, pick } = item;
  const whenPlain = () => ({ color: ink, background: paper, border: inkSoft });
  const whenBurned = () => ({ color: inkSoft, background: paperDeep, border: paperDeep });
  const whenCarved = () => ({ color: ink, background: paper, border: gold });
  const whenLaw = () => ({ color: paper, background: nila, border: ink });
  const look = match(style)
    .with("plain", whenPlain)
    .with("burned", whenBurned)
    .with("carved", whenCarved)
    .with("law", whenLaw)
    .exhaustive();
  return pickable(label(item.text, { ...look, size }), pick);
}

interface SlipStackHeld {
  key: string;
  sprites: THREE.Sprite[];
}

const readSlipContent = ({ text, style }: SlipItem) => [text, style];
const readSpriteX = ({ scale }: THREE.Sprite) => scale.x;

/** A rebuildable stack of slip sprites under `parent`, placed by `spot`. */
function slipStack(parent: THREE.Group, palette: GamePalette, size: number, spot: BoardSpots["spot"]) {
  const held: SlipStackHeld = { key: "", sprites: [] };
  const set = (items: SlipItem[]) => {
    const key = JSON.stringify(map(items, readSlipContent));
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const createSlipSprite = (item: SlipItem) => slipSprite(item, palette, size);
    const sprites = map(items, createSlipSprite);
    const widest = max(map(sprites, readSpriteX)) ?? 0;
    const placeSlipSprite = (sprite: THREE.Sprite, index: number) => {
      const { position, userData, scale } = sprite;
      const slipSpot = spot(index, items.length, widest);
      position.set(slipSpot.x, slipSpot.y, 0.12);
      userData.base = scale.clone();
      parent.add(sprite);
      return sprite;
    };
    held.sprites = map(sprites, placeSlipSprite);
  };
  /** The hovered slip grows a little. */
  const highlight = (index: number | null) => {
    const enlargeHoveredSlip = (sprite: THREE.Sprite, spriteIndex: number) =>
      sprite.scale.copy(baseScaleOf(sprite)).multiplyScalar(index === spriteIndex ? 1.15 : 1);
    return held.sprites.forEach(enlargeHoveredSlip);
  };
  return { set, highlight };
}

/** A leaf plank on two posts carrying a title and slips, laid out by `at`. */
function makeBoard(at: BoardSpots, color: string, title: THREE.Sprite) {
  const group = new THREE.Group();
  const plank = makeBlock(at.plank.width, at.plank.height, 0.08, { color, halftone: 0.35 }, 0.03);
  plank.position.set(at.plank.x, at.plank.y, 0);
  const tall = at.plank.y + at.plank.height + 0.05;
  const postGeometry = new THREE.CylinderGeometry(0.05, 0.06, tall, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set(at.plank.x + (side * at.plank.width) / 2, tall / 2, -0.02);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  title.position.set(at.title.x, at.title.y, at.title.z);
  group.add(plank, title, ...posts);
  return group;
}

export function makeLontar(at: BoardSpots, palette: GamePalette, sign: string, size: number) {
  const { paper, soga, ink } = palette;
  const title = label(sign, { color: paper, background: soga, border: ink, size });
  const group = makeBoard(at, LEAF, title);
  const stack = slipStack(group, palette, size, at.spot);
  return { group, title, setSlips: stack.set, highlight: stack.highlight };
}

/** The basket of slips to carve (close rounds): a second plank. */
export function makeBasket(at: BoardSpots, palette: GamePalette, sign: string, size: number) {
  const { paper, gold, ink, paperDeep } = palette;
  const title = label(sign, { color: paper, background: gold, border: ink, size });
  const group = makeBoard(at, paperDeep, title);
  const stack = slipStack(group, palette, size, at.spot);
  return { group, setSlips: stack.set, highlight: stack.highlight };
}
