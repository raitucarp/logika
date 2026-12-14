import * as THREE from "three";
import { map, sum } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { PanelContent, TabTone } from "./card";
import { COLORS } from "./items";
import { PANEL, SIZE } from "./layout";
import { dropObject, label } from "./sprites";
import { addAll } from "@/lib/three-add";

/**
 * Mama Ruth's order board on two posts: a row of order tabs (number and
 * time left), the chosen order's title, its batches, its line, and the
 * buttons it allows. The whole board is scaled by the text scale; its
 * sprites are rebuilt only when the content changes.
 */

const BOARD = "#efe0bd";

/** Sprites laid out side by side, centred on x = 0. */
const rowOf = (sprites: THREE.Sprite[], y: number, gap: number) => {
  const widths = map(sprites, (s) => s.scale.x);
  const total = sum(widths) + gap * (sprites.length - 1);
  sprites.forEach((s, i) => s.position.set(sum(widths.slice(0, i)) + gap * i + widths[i] / 2 - total / 2, y, 0.1));
};

export function makePanel(palette: GamePalette, k: number, size: { w: number; h: number }) {
  const { w, h } = size;
  const group = new THREE.Group();
  group.scale.setScalar(k);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.z = -0.06;
  const bands = map([palette.ink, palette.soga, palette.paper], (color, i) => {
    const b = makeBlock(w + 0.1, 0.06, 0.16, { color, halftone: 0.25 }, 0.02);
    b.position.y = h + 0.01 + i * 0.06;
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: COLORS.wood });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    return p;
  });
  group.add(board, ...bands, ...posts);
  const held = { tabsKey: "", restKey: "", tabs: [] as THREE.Sprite[], rest: [] as THREE.Sprite[] };
  const top = h - PANEL.pad - PANEL.tab / 2;

  const tabLook = (tone: TabTone) =>
    match(tone)
      .with("chosen", () => ({ color: palette.ink, background: palette.gold, border: palette.ink }))
      .with("open", () => ({ color: palette.ink, background: palette.paper, border: palette.nila }))
      .with("moving", () => ({ color: palette.paper, background: palette.sage, border: palette.ink }))
      .with("late", () => ({ color: palette.paper, background: palette.soga, border: palette.ink }))
      .exhaustive();

  /** The tabs change every second (their clocks); the rest only when the order or its line changes. */
  const showTabs = (c: PanelContent) => {
    const key = JSON.stringify(c.tabs);
    if (key === held.tabsKey) return;
    held.tabsKey = key;
    held.tabs.forEach(dropObject);
    held.tabs = map(c.tabs, (t) => pickable(label(t.text, { ...tabLook(t.tone), size: SIZE.tab }), { tab: t.index }));
    rowOf(held.tabs, top, 0.12);
    if (held.tabs.length) group.add(...held.tabs);
  };

  const showRest = (c: PanelContent) => {
    const key = JSON.stringify([c.title, c.rows, c.buttons]);
    if (key === held.restKey) return;
    held.restKey = key;
    held.rest.forEach(dropObject);
    const title = label(c.title, { color: palette.ink, size: SIZE.title });
    title.position.set(0, top - PANEL.tab / 2 - PANEL.row / 2, 0.1);
    const rows = map(c.rows, (text, i) => {
      const s = label(text || " ", { color: palette.ink, background: palette.paper, size: SIZE.row });
      s.position.set(0, top - PANEL.tab / 2 - PANEL.row * (1.5 + i), 0.1);
      return s;
    });
    const buttons = map(c.buttons, (b) =>
      pickable(label(b.text, { color: palette.paper, background: b.id === "refuse" || b.id === "no" ? palette.soga : palette.nila, border: palette.ink, size: SIZE.button }), {
        button: b.id,
      })
    );
    rowOf(buttons, PANEL.pad + PANEL.btn / 2, 0.16);
    held.rest = [title, ...rows, ...buttons];
    addAll(group, ...held.rest);
  };

  const show = (c: PanelContent) => {
    showTabs(c);
    showRest(c);
  };

  /** The hovered tab or button grows a little. */
  const highlight = (tab: number | null, button: string | null) =>
    [...held.tabs, ...held.rest].forEach((s) => {
      const on = (tab !== null && s.userData.tab === tab) || (button !== null && s.userData.button === button);
      s.scale.copy(s.userData.base as THREE.Vector3).multiplyScalar(on ? 1.1 : 1);
    });

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
