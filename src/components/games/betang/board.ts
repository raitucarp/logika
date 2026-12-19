import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import type { Controls, Head, Item, Ribbon, Tone } from "./content";
import { WOOD } from "./door-kit";
import { flowRows, rowCentres } from "./layout";
import { GAP, ROW, type Plan } from "./plan";
import type { Target } from "./state";
import { dropObject, label, measure } from "./sprites";
import { wrapLines } from "./text";
import { addAll } from "@/lib/three-add";

/**
 * Tambi Ruhui's board, standing in the yard in front of the betang: an
 * ulin plank board under a band of red, gold and black, with three
 * sections drawn as sprites: the head, the roll-call ribbon, and the
 * controls. Each section is redrawn only when its content changes.
 */

const BOARD = "#efe0bd";

interface BoardHeld {
  readonly keys: string[];
  readonly parts: THREE.Sprite[][];
}

export function makeBoard(plan: Plan, palette: GamePalette) {
  const { soga, gold, ink, paper, nila, inkSoft, paperDeep } = palette;
  const { t, board, chipW } = plan;
  const { w, h, top, z, innerW } = board;
  const bottom = top - h;
  /** Board-local height of a screen height. */
  const yOf = (sy: number) => (sy - bottom) / 0.8165;
  const group = new THREE.Group();
  group.position.set(0, 0, z);
  const hl = h / 0.8165;
  const plank = makeBlock(w, hl, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  plank.position.set(0, 0, -0.06);
  const bands = map([soga, gold, ink], (color, index) => {
    const block = makeBlock(w + 0.12, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, hl + 0.01 + index * 0.07, 0);
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.08, 0.09, hl + 0.3, 7);
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, makeRisoMaterial({ color: WOOD })));
    mesh.position.set((side * w) / 2, (hl + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  });
  group.add(plank, ...bands, ...posts);

  const look = (tone: Tone): TextSpriteOptions =>
    match(tone)
      .with("main", () => ({ color: paper, background: nila, border: ink }))
      .with("plain", () => ({ color: ink, background: paper, border: soga }))
      .with("tile", () => ({ color: ink, background: "#e6cc98", border: WOOD }))
      .with("slot", () => ({ color: ink, background: paper, border: ink }))
      .with("empty", () => ({ color: inkSoft, background: paperDeep, border: inkSoft }))
      .with("start", () => ({ color: paper, background: soga, border: ink }))
      .with("chip", () => ({ color: ink, background: paper, border: nila }))
      .with("repeat", () => ({ color: ink, background: gold, border: ink }))
      .with("bad", () => ({ color: paper, background: soga, border: ink }))
      .with("wait", () => ({ color: inkSoft, background: paperDeep }))
      .with("turn", () => ({ color: inkSoft }))
      .with("tail", () => ({ color: ink }))
      .exhaustive();

  const make = ({ text, tone, pick }: Item) => {
    const sprite = label(text, { ...look(tone), size: t });
    return pick ? pickable(sprite, { ...pick }) : sprite;
  };
  /** Lays a row of sprites (centred cells) at screen height sy. */
  const lay = (sprites: THREE.Sprite[], cells: number[], sy: number) =>
    rowCentres(cells, GAP).forEach((x, index) => sprites[index]?.position.set(x, yOf(sy), 0.1));

  const held: BoardHeld = { keys: ["", "", ""], parts: [[], [], []] };
  const swap = (index: number, key: string, draw: () => THREE.Sprite[]) => {
    if (held.keys[index] === key) return;
    held.parts[index].forEach(dropObject);
    held.keys[index] = key;
    held.parts[index] = draw();
    addAll(group, ...held.parts[index]);
  };

  const linesTop = top - t * (ROW.pad + ROW.title);
  const ribbonTop = linesTop - t * (ROW.line * board.lines + ROW.gap);
  const ctrlTop = ribbonTop - t * (ROW.turn + ROW.chip + ROW.gap);

  const showHead = (head: Head) =>
    swap(0, JSON.stringify(head), () => {
      const title = label(head.title, { ...look("start"), color: paper, background: ink, border: gold, size: t });
      title.position.set(0, yOf(top - t * (ROW.pad + ROW.title / 2)) + 0.04, 0.1);
      const lines = map(wrapLines(head.lines, innerW, t, measure), (text, index) => {
        const sprite = label(text, { color: ink, size: t });
        sprite.position.set(0, yOf(linesTop - t * ROW.line * (index + 0.5)), 0.1);
        return sprite;
      });
      return [title, ...lines];
    });

  const showRibbon = (ribbon: Ribbon) =>
    swap(1, JSON.stringify(ribbon), () => {
      const chips = map(ribbon.chips, make);
      const tail = ribbon.tail ? [make(ribbon.tail)] : [];
      const cells = [...map(ribbon.chips, () => chipW), ...map(tail, ({ scale }) => scale.x)];
      lay([...chips, ...tail], cells, ribbonTop - t * (ROW.turn + ROW.chip / 2));
      const turns = map(ribbon.turns, make);
      lay(turns, map(ribbon.turns, () => chipW), ribbonTop - (t * ROW.turn) / 2);
      return [...turns, ...chips, ...tail];
    });

  const showControls = (controls: Controls) =>
    swap(2, JSON.stringify(controls), () => {
      const rows = flatMap(controls.groups, ({ items }) => {
        const sprites = map(items, make);
        const cells = map(items, ({ cell }, index) => Math.max(sprites[index].scale.x, cell ?? 0));
        return map(flowRows(cells, innerW, GAP), (index) => ({ sprites: map(index, (index) => sprites[index]), cells: map(index, (index) => cells[index]) }));
      });
      rows.forEach(({ sprites, cells }, index) => lay(sprites, cells, ctrlTop - t * ROW.ctrl * (index + 0.5)));
      return flatMap(rows, "sprites");
    });

  /** The hovered item grows a little. */
  const highlight = (hot: (target: Target) => boolean) =>
    held.parts.forEach((part) =>
      part.forEach((sprite) => sprite.scale.copy(baseScaleOf(sprite)).multiplyScalar(sprite.userData.pick && hot(sprite.userData) ? 1.1 : 1))
    );

  /** Site position of a ribbon chip (for floating words). */
  const chipAt = (index: number) => {
    const sprite = held.parts[1].find(({ userData, position }) => userData.chip === index && position.y < yOf(ribbonTop - t * ROW.turn));
    return sprite ? group.localToWorld(sprite.position.clone()) : null;
  };

  return { group, showHead, showRibbon, showControls, highlight, chipAt, dispose: () => postGeo.dispose() };
}

export type Board = ReturnType<typeof makeBoard>;
