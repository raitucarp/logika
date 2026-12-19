import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import type { Controls, Head, Item, Ribbon, Tone } from "./content";
import { WOOD } from "./door-kit";
import { flowRows, rowCentres } from "./layout";
import { GAP, ROW, type Plan } from "./plan";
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

export function makeBoard(plan: Plan, palette: GamePalette) {
  const { t } = plan;
  const { w, h, top, z, innerW } = plan.board;
  const bottom = top - h;
  /** Board-local height of a screen height. */
  const yOf = (sy: number) => (sy - bottom) / 0.8165;
  const group = new THREE.Group();
  group.position.set(0, 0, z);
  const hl = h / 0.8165;
  const plank = makeBlock(w, hl, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  plank.position.set(0, 0, -0.06);
  const bands = map([palette.soga, palette.gold, palette.ink], (color, i) => {
    const b = makeBlock(w + 0.12, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, hl + 0.01 + i * 0.07, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.08, 0.09, hl + 0.3, 7);
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, makeRisoMaterial({ color: WOOD })));
    p.position.set((side * w) / 2, (hl + 0.3) / 2 - 0.15, -0.1);
    return p;
  });
  group.add(plank, ...bands, ...posts);

  const look = (tone: Tone): TextSpriteOptions =>
    match(tone)
      .with("main", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.soga }))
      .with("tile", () => ({ color: palette.ink, background: "#e6cc98", border: WOOD }))
      .with("slot", () => ({ color: palette.ink, background: palette.paper, border: palette.ink }))
      .with("empty", () => ({ color: palette.inkSoft, background: palette.paperDeep, border: palette.inkSoft }))
      .with("start", () => ({ color: palette.paper, background: palette.soga, border: palette.ink }))
      .with("chip", () => ({ color: palette.ink, background: palette.paper, border: palette.nila }))
      .with("repeat", () => ({ color: palette.ink, background: palette.gold, border: palette.ink }))
      .with("bad", () => ({ color: palette.paper, background: palette.soga, border: palette.ink }))
      .with("wait", () => ({ color: palette.inkSoft, background: palette.paperDeep }))
      .with("turn", () => ({ color: palette.inkSoft }))
      .with("tail", () => ({ color: palette.ink }))
      .exhaustive();

  const make = (item: Item) => {
    const s = label(item.text, { ...look(item.tone), size: t });
    return item.pick ? pickable(s, { ...item.pick }) : s;
  };
  /** Lays a row of sprites (centred cells) at screen height sy. */
  const lay = (sprites: THREE.Sprite[], cells: number[], sy: number) =>
    rowCentres(cells, GAP).forEach((x, i) => sprites[i]?.position.set(x, yOf(sy), 0.1));

  const held = { keys: ["", "", ""], parts: [[], [], []] as THREE.Sprite[][] };
  const swap = (i: number, key: string, draw: () => THREE.Sprite[]) => {
    if (held.keys[i] === key) return;
    held.parts[i].forEach(dropObject);
    held.keys[i] = key;
    held.parts[i] = draw();
    addAll(group, ...held.parts[i]);
  };

  const linesTop = top - t * (ROW.pad + ROW.title);
  const ribbonTop = linesTop - t * (ROW.line * plan.board.lines + ROW.gap);
  const ctrlTop = ribbonTop - t * (ROW.turn + ROW.chip + ROW.gap);

  const showHead = (head: Head) =>
    swap(0, JSON.stringify(head), () => {
      const title = label(head.title, { ...look("start"), color: palette.paper, background: palette.ink, border: palette.gold, size: t });
      title.position.set(0, yOf(top - t * (ROW.pad + ROW.title / 2)) + 0.04, 0.1);
      const lines = map(wrapLines(head.lines, innerW, t, measure), (text, i) => {
        const s = label(text, { color: palette.ink, size: t });
        s.position.set(0, yOf(linesTop - t * ROW.line * (i + 0.5)), 0.1);
        return s;
      });
      return [title, ...lines];
    });

  const showRibbon = (r: Ribbon) =>
    swap(1, JSON.stringify(r), () => {
      const chips = map(r.chips, make);
      const tail = r.tail ? [make(r.tail)] : [];
      const cells = [...map(r.chips, () => plan.chipW), ...map(tail, (s) => s.scale.x)];
      lay([...chips, ...tail], cells, ribbonTop - t * (ROW.turn + ROW.chip / 2));
      const turns = map(r.turns, make);
      lay(turns, map(r.turns, () => plan.chipW), ribbonTop - (t * ROW.turn) / 2);
      return [...turns, ...chips, ...tail];
    });

  const showControls = (c: Controls) =>
    swap(2, JSON.stringify(c), () => {
      const rows = flatMap(c.groups, (g) => {
        const sprites = map(g.items, make);
        const cells = map(g.items, (it, i) => Math.max(sprites[i].scale.x, it.cell ?? 0));
        return map(flowRows(cells, innerW, GAP), (idx) => ({ sprites: map(idx, (i) => sprites[i]), cells: map(idx, (i) => cells[i]) }));
      });
      rows.forEach((row, j) => lay(row.sprites, row.cells, ctrlTop - t * ROW.ctrl * (j + 0.5)));
      return flatMap(rows, "sprites");
    });

  /** The hovered item grows a little. */
  const highlight = (hot: (d: Record<string, unknown>) => boolean) =>
    held.parts.forEach((part) =>
      part.forEach((s) => s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(s.userData.pick && hot(s.userData) ? 1.1 : 1))
    );

  /** Site position of a ribbon chip (for floating words). */
  const chipAt = (i: number) => {
    const s = held.parts[1].find((x) => x.userData.chip === i && x.position.y < yOf(ribbonTop - t * ROW.turn));
    return s ? group.localToWorld(s.position.clone()) : null;
  };

  return { group, showHead, showRibbon, showControls, highlight, chipAt, dispose: () => postGeo.dispose() };
}

export type Board = ReturnType<typeof makeBoard>;
