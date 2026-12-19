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
  const widths = map(sprites, ({ scale }) => scale.x);
  const total = sum(widths) + gap * (sprites.length - 1);
  sprites.forEach(({ position }, index) => position.set(sum(widths.slice(0, index)) + gap * index + widths[index] / 2 - total / 2, y, 0.1));
};

interface PanelHeld {
  tabsKey: string;
  restKey: string;
  tabs: THREE.Sprite[];
  rest: THREE.Sprite[];
}

export function makePanel(palette: GamePalette, k: number, size: { readonly w: number; readonly h: number }) {
  const { ink, soga, paper, gold, nila, sage } = palette;
  const { w, h } = size;
  const group = new THREE.Group();
  group.scale.setScalar(k);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.z = -0.06;
  const bands = map([ink, soga, paper], (color, index) => {
    const block = makeBlock(w + 0.1, 0.06, 0.16, { color, halftone: 0.25 }, 0.02);
    block.position.y = h + 0.01 + index * 0.06;
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: COLORS.wood });
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, postMat));
    mesh.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  });
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { tabsKey: "", restKey: "", tabs: [], rest: [] };
  const top = h - PANEL.pad - PANEL.tab / 2;

  const tabLook = (tone: TabTone) =>
    match(tone)
      .with("chosen", () => ({ color: ink, background: gold, border: ink }))
      .with("open", () => ({ color: ink, background: paper, border: nila }))
      .with("moving", () => ({ color: paper, background: sage, border: ink }))
      .with("late", () => ({ color: paper, background: soga, border: ink }))
      .exhaustive();

  /** The tabs change every second (their clocks); the rest only when the order or its line changes. */
  const showTabs = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent.tabs);
    if (key === held.tabsKey) return;
    held.tabsKey = key;
    held.tabs.forEach(dropObject);
    held.tabs = map(panelContent.tabs, ({ text, tone, index }) => pickable(label(text, { ...tabLook(tone), size: SIZE.tab }), { tab: index }));
    rowOf(held.tabs, top, 0.12);
    if (held.tabs.length) group.add(...held.tabs);
  };

  const showRest = (panelContent: PanelContent) => {
    const key = JSON.stringify([panelContent.title, panelContent.rows, panelContent.buttons]);
    if (key === held.restKey) return;
    held.restKey = key;
    held.rest.forEach(dropObject);
    const title = label(panelContent.title, { color: ink, size: SIZE.title });
    title.position.set(0, top - PANEL.tab / 2 - PANEL.row / 2, 0.1);
    const rows = map(panelContent.rows, (text, index) => {
      const sprite = label(text || " ", { color: ink, background: paper, size: SIZE.row });
      sprite.position.set(0, top - PANEL.tab / 2 - PANEL.row * (1.5 + index), 0.1);
      return sprite;
    });
    const buttons = map(panelContent.buttons, ({ text, id }) =>
      pickable(label(text, { color: paper, background: id === "refuse" || id === "no" ? soga : nila, border: ink, size: SIZE.button }), {
        button: id,
      })
    );
    rowOf(buttons, PANEL.pad + PANEL.btn / 2, 0.16);
    held.rest = [title, ...rows, ...buttons];
    addAll(group, ...held.rest);
  };

  const show = (panelContent: PanelContent) => {
    showTabs(panelContent);
    showRest(panelContent);
  };

  /** The hovered tab or button grows a little. */
  const highlight = (tab: number | null, button: string | null) =>
    [...held.tabs, ...held.rest].forEach(({ userData, scale }) => {
      const isOn = (tab !== null && userData.tab === tab) || (button !== null && userData.button === button);
      scale.copy(userData.base).multiplyScalar(isOn ? 1.1 : 1);
    });

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
