import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, RISE, SINK, STREET_YAW, type Layout } from "./layout";
import { dropObject, sign, SIZE, txt } from "./sprites";

/**
 * The village notice board: one line per known testimony ("Wea ∼ Dhiu",
 * "Meze ≁ Wea"). Lines that name the chosen villager light up, a "not kin"
 * testimony contradicted by a chain glows red, struck lies are greyed out,
 * and a footer says how much news is still on its way. Every line can be
 * pointed at (its meaning) and, when testimonies clash, struck out. The
 * board is a grid read row by row: the title, the lines, then the footer.
 */

export type LineTone = "plain" | "mine" | "clash" | "struck";

export interface BoardLine {
  readonly i: number;
  readonly text: string;
  readonly tone: LineTone;
}

export const BASE_Y = 0.3;

export function buildBoard(root: THREE.Group, layout: Layout, palette: GamePalette, title: string, ui: number) {
  const { paper, nila, ink, inkSoft, soga, paperDeep, gold } = palette;
  const { grid, board } = layout;
  const height = grid.h;
  const width = grid.cols * grid.pitch + 0.25;
  const group = new THREE.Group();
  group.position.copy(board);
  const wood = makeRisoMaterial({ color: "#8a5a36" });
  const posts = map([-width / 2 - 0.05, width / 2 + 0.05], (s) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, BASE_Y + height, 6), wood));
    mesh.position.copy(at(s, -0.05, (BASE_Y + height) / 2));
    return mesh;
  });
  const panel = makeBlock(width, height, 0.08, { color: "#c79a64", halftone: 0.4 }, 0.03);
  panel.rotation.y = STREET_YAW;
  panel.position.y = BASE_Y;
  const top = BASE_Y + height;
  /** Grid cell j (local to the line holder, which stands 0.15 in front of the panel). */
  const cell = (j: number) => {
    const screen = RISE * top - 0.06 - grid.row / 2 - Math.floor(j / grid.cols) * grid.row;
    return at(((j % grid.cols) - (grid.cols - 1) / 2) * grid.pitch, 0, (screen + SINK * 0.15) / RISE);
  };
  const head = sign(title, { color: paper, background: nila, border: ink, size: txt(SIZE.head, ui) });
  head.position.copy(cell(0).add(at(0, 0.15)));
  group.add(panel, head, ...posts);
  root.add(group);
  const lines = new THREE.Group();
  lines.position.copy(at(0, 0.15));
  group.add(lines);
  const seen = { key: "" };

  const look = (tone: LineTone) =>
    match(tone)
      .with("plain", () => ({ color: ink, background: paper, border: inkSoft }))
      .with("mine", () => ({ color: paper, background: nila, border: ink }))
      .with("clash", () => ({ color: paper, background: soga, border: ink }))
      .with("struck", () => ({ color: inkSoft, background: paperDeep, border: paperDeep }))
      .exhaustive();

  const sync = (items: BoardLine[], footer: string | null) => {
    const key = JSON.stringify([items, footer]);
    if (key === seen.key) return;
    seen.key = key;
    forEach([...lines.children], dropObject);
    const sprites = map(items, (boardLine, index) => {
      const { i, tone } = boardLine;
      const holder = pickable(new THREE.Group(), { line: i });
      const sprite = sign(boardLine.text, { ...look(tone), size: txt(SIZE.line, ui) });
      // The pill itself is the click target: a wider hit volume would reach over the neighbouring lines.
      holder.add(sprite);
      holder.position.copy(cell(index + 1));
      return holder;
    });
    const tail = footer ? [sign(footer, { color: paper, background: gold, border: ink, size: txt(SIZE.footer, ui) })] : [];
    forEach(tail, ({ position }) => position.copy(cell(items.length + 1)));
    if (sprites.length + tail.length) lines.add(...sprites, ...tail);
  };

  return { group, sync, top };
}

export type Board = ReturnType<typeof buildBoard>;
