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
  i: number;
  text: string;
  tone: LineTone;
}

export const BASE_Y = 0.3;

export function buildBoard(root: THREE.Group, layout: Layout, palette: GamePalette, title: string, ui: number) {
  const { grid } = layout;
  const height = grid.h;
  const width = grid.cols * grid.pitch + 0.25;
  const group = new THREE.Group();
  group.position.copy(layout.board);
  const wood = makeRisoMaterial({ color: "#8a5a36" });
  const posts = map([-width / 2 - 0.05, width / 2 + 0.05], (s) => {
    const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, BASE_Y + height, 6), wood));
    p.position.copy(at(s, -0.05, (BASE_Y + height) / 2));
    return p;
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
  const head = sign(title, { color: palette.paper, background: palette.nila, border: palette.ink, size: txt(SIZE.head, ui) });
  head.position.copy(cell(0).add(at(0, 0.15)));
  group.add(panel, head, ...posts);
  root.add(group);
  const lines = new THREE.Group();
  lines.position.copy(at(0, 0.15));
  group.add(lines);
  const seen = { key: "" };

  const look = (tone: LineTone) =>
    match(tone)
      .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.inkSoft }))
      .with("mine", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("clash", () => ({ color: palette.paper, background: palette.soga, border: palette.ink }))
      .with("struck", () => ({ color: palette.inkSoft, background: palette.paperDeep, border: palette.paperDeep }))
      .exhaustive();

  const sync = (items: BoardLine[], footer: string | null) => {
    const key = JSON.stringify([items, footer]);
    if (key === seen.key) return;
    seen.key = key;
    forEach([...lines.children], dropObject);
    const sprites = map(items, (it, k) => {
      const holder = pickable(new THREE.Group(), { line: it.i });
      const s = sign(it.text, { ...look(it.tone), size: txt(SIZE.line, ui) });
      // The pill itself is the click target: a wider hit volume would reach over the neighbouring lines.
      holder.add(s);
      holder.position.copy(cell(k + 1));
      return holder;
    });
    const tail = footer ? [sign(footer, { color: palette.paper, background: palette.gold, border: palette.ink, size: txt(SIZE.footer, ui) })] : [];
    forEach(tail, (s) => s.position.copy(cell(items.length + 1)));
    if (sprites.length + tail.length) lines.add(...sprites, ...tail);
  };

  return { group, sync, top };
}

export type Board = ReturnType<typeof buildBoard>;
