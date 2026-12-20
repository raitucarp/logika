import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, RISE, SINK, STREET_YAW, type Layout } from "./layout";
import { dropObject, sign, SIZE, otherText } from "./sprites";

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
  readonly index: number;
  readonly text: string;
  readonly tone: LineTone;
}

export const BASE_Y = 0.3;

export function buildBoard(root: THREE.Group, layout: Layout, palette: GamePalette, title: string, ui: number) {
  const { paper, nila, ink, inkSoft, soga, paperDeep, gold } = palette;
  const { grid, board } = layout;
  const height = grid.height;
  const width = grid.columns * grid.pitch + 0.25;
  const group = new THREE.Group();
  group.position.copy(board);
  const wood = makeRisoMaterial({ color: "#8a5a36" });
  const createMesh = (streetOffset: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, BASE_Y + height, 6), wood));
    mesh.position.copy(at(streetOffset, -0.05, (BASE_Y + height) / 2));
    return mesh;
  };
  const posts = map([-width / 2 - 0.05, width / 2 + 0.05], createMesh);
  const panel = makeBlock(width, height, 0.08, { color: "#c79a64", halftone: 0.4 }, 0.03);
  panel.rotation.y = STREET_YAW;
  panel.position.y = BASE_Y;
  const top = BASE_Y + height;
  /** Grid cell j (local to the line holder, which stands 0.15 in front of the panel). */
  const cell = (index: number) => {
    const screen = RISE * top - 0.06 - grid.row / 2 - Math.floor(index / grid.columns) * grid.row;
    return at(((index % grid.columns) - (grid.columns - 1) / 2) * grid.pitch, 0, (screen + SINK * 0.15) / RISE);
  };
  const head = sign(title, { color: paper, background: nila, border: ink, size: otherText(SIZE.head, ui) });
  head.position.copy(cell(0).add(at(0, 0.15)));
  group.add(panel, head, ...posts);
  root.add(group);
  const lines = new THREE.Group();
  lines.position.copy(at(0, 0.15));
  group.add(lines);
  const seen = { key: "" };

  const look = (tone: LineTone) => {
    const whenPlain = () => ({ color: ink, background: paper, border: inkSoft });
    const whenMine = () => ({ color: paper, background: nila, border: ink });
    const whenClash = () => ({ color: paper, background: soga, border: ink });
    const whenStruck = () => ({ color: inkSoft, background: paperDeep, border: paperDeep });
    return match(tone)
      .with("plain", whenPlain)
      .with("mine", whenMine)
      .with("clash", whenClash)
      .with("struck", whenStruck)
      .exhaustive();
  };

  const synchronize = (items: BoardLine[], footer: string | null) => {
    const key = JSON.stringify([items, footer]);
    if (key === seen.key) return;
    seen.key = key;
    forEach([...lines.children], dropObject);
    const createSprite = (boardLine: BoardLine, index: number) => {
      const { index: otherIndex, tone } = boardLine;
      const holder = pickable(new THREE.Group(), { line: otherIndex });
      const sprite = sign(boardLine.text, { ...look(tone), size: otherText(SIZE.line, ui) });
      // The pill itself is the click target: a wider hit volume would reach over the neighbouring lines.
      holder.add(sprite);
      holder.position.copy(cell(index + 1));
      return holder;
    };
    const sprites = map(items, createSprite);
    const tail = footer
      ? [sign(footer, { color: paper, background: gold, border: ink, size: otherText(SIZE.footer, ui) })]
      : [];
    const copyPosition = ({ position }: THREE.Sprite) => position.copy(cell(items.length + 1));
    forEach(tail, copyPosition);
    if (sprites.length + tail.length) lines.add(...sprites, ...tail);
  };

  return { group, synchronize, top };
}

export type Board = ReturnType<typeof buildBoard>;
