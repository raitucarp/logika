import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, STREET_YAW, type Layout } from "./layout";
import { dropObject, hitVolume, sign } from "./sprites";

/**
 * The village notice board: one line per known testimony ("Wea ∼ Dhiu",
 * "Meze ≁ Wea"). Lines that name the chosen villager light up, a "not kin"
 * testimony contradicted by a chain glows red, struck lies are greyed out,
 * and a footer says how much news is still on its way. Every line can be
 * pointed at (its meaning) and, when testimonies clash, struck out.
 */

export type LineTone = "plain" | "mine" | "clash" | "struck";

export interface BoardLine {
  i: number;
  text: string;
  tone: LineTone;
}

const BASE_Y = 0.3;
const WIDTH = 2.7;

export function buildBoard(root: THREE.Group, layout: Layout, palette: GamePalette, title: string, rows: number, ui: number) {
  const row = 0.46 * ui;
  const height = 0.7 + rows * row;
  const group = new THREE.Group();
  group.position.copy(layout.board);
  const wood = makeRisoMaterial({ color: "#8a5a36" });
  const posts = map([-WIDTH / 2 - 0.05, WIDTH / 2 + 0.05], (s) => {
    const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, BASE_Y + height, 6), wood));
    p.position.copy(at(s, -0.05, (BASE_Y + height) / 2));
    return p;
  });
  const panel = makeBlock(WIDTH, height, 0.08, { color: "#c79a64", halftone: 0.4 }, 0.03);
  panel.rotation.y = STREET_YAW;
  panel.position.y = BASE_Y;
  const top = BASE_Y + height;
  const head = sign(title, { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.46 * ui });
  head.position.copy(at(0, 0.1, top + 0.1));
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
      const s = sign(it.text, { ...look(it.tone), size: 0.4 * ui });
      holder.position.y = top - 0.4 - k * row;
      const hit = hitVolume(0.9, row);
      hit.position.y = -row / 2;
      holder.add(s, hit);
      return holder;
    });
    const tail = footer ? [sign(footer, { color: palette.paper, background: palette.gold, border: palette.ink, size: 0.36 * ui })] : [];
    forEach(tail, (s) => (s.position.y = top - 0.4 - items.length * row));
    if (sprites.length + tail.length) lines.add(...sprites, ...tail);
  };

  return { group, sync, top };
}

export type Board = ReturnType<typeof buildBoard>;
