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
import type { CreateButtonInput, CreateTabSpriteInput, BandIndex, RowIndex, PanelHeld, Size } from "./panel-types";

/**
 * Mama Ruth's order board on two posts: a row of order tabs (number and
 * time left), the chosen order's title, its batches, its line, and the
 * buttons it allows. The whole board is scaled by the text scale; its
 * sprites are rebuilt only when the content changes.
 */

const BOARD = "#efe0bd";

const createWidth = ({ scale }: THREE.Sprite) => scale.x;

/** Sprites laid out side by side, centred on x = 0. */
const rowOf = (sprites: THREE.Sprite[], y: number, gap: number) => {
  const widths = map(sprites, createWidth);
  const total = sum(widths) + gap * (sprites.length - 1);
  const setPosition = ({ position }: THREE.Sprite, index: number) =>
    position.set(sum(widths.slice(0, index)) + gap * index + widths[index] / 2 - total / 2, y, 0.1);
  sprites.forEach(setPosition);
};

export function makePanel(palette: GamePalette, textScale: number, size: Size) {
  const { ink, soga, paper, gold, nila, sage } = palette;
  const { width, height } = size;
  const group = new THREE.Group();
  group.scale.setScalar(textScale);
  const board = makeBlock(width, height, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.z = -0.06;
  const createBand = (color: string, index: BandIndex) => {
    const block = makeBlock(width + 0.1, 0.06, 0.16, { color, halftone: 0.25 }, 0.02);
    block.position.y = height + 0.01 + index * 0.06;
    return block;
  };
  const bands = map([ink, soga, paper], createBand);
  const postGeometry = new THREE.CylinderGeometry(0.07, 0.08, height + 0.3, 7);
  const postMaterial = makeRisoMaterial({ color: COLORS.wood });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set((side * width) / 2, (height + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { tabsKey: "", restKey: "", tabs: [], rest: [] };
  const top = height - PANEL.pad - PANEL.tab / 2;

  const tabLook = (tone: TabTone) => {
    const whenChosen = () => ({ color: ink, background: gold, border: ink });
    const whenOpen = () => ({ color: ink, background: paper, border: nila });
    const whenMoving = () => ({ color: paper, background: sage, border: ink });
    const whenLate = () => ({ color: paper, background: soga, border: ink });
    return match(tone)
      .with("chosen", whenChosen)
      .with("open", whenOpen)
      .with("moving", whenMoving)
      .with("late", whenLate)
      .exhaustive();
  };

  /** The tabs change every second (their clocks); the rest only when the order or its line changes. */
  const showTabs = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent.tabs);
    if (key === held.tabsKey) return;
    held.tabsKey = key;
    held.tabs.forEach(dropObject);
    const createTabSprite = ({ text, tone, index }: CreateTabSpriteInput) =>
      pickable(label(text, { ...tabLook(tone), size: SIZE.tab }), { tab: index });
    held.tabs = map(panelContent.tabs, createTabSprite);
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
    const createRow = (text: string, index: RowIndex) => {
      const sprite = label(text || " ", { color: ink, background: paper, size: SIZE.row });
      sprite.position.set(0, top - PANEL.tab / 2 - PANEL.row * (1.5 + index), 0.1);
      return sprite;
    };
    const rows = map(panelContent.rows, createRow);
    const createButton = ({ text, id }: CreateButtonInput) =>
      pickable(
        label(text, {
          color: paper,
          background: id === "refuse" || id === "no" ? soga : nila,
          border: ink,
          size: SIZE.button,
        }),
        {
          button: id,
        }
      );
    const buttons = map(panelContent.buttons, createButton);
    rowOf(buttons, PANEL.pad + PANEL.button / 2, 0.16);
    held.rest = [title, ...rows, ...buttons];
    addAll(group, ...held.rest);
  };

  const show = (panelContent: PanelContent) => {
    showTabs(panelContent);
    showRest(panelContent);
  };

  /** The hovered tab or button grows a little. */
  const highlight = (tab: number | null, button: string | null) => {
    const highlightSprite = ({ userData, scale }: THREE.Sprite) => {
      const isOn = (tab !== null && userData.tab === tab) || (button !== null && userData.button === button);
      scale.copy(userData.base).multiplyScalar(isOn ? 1.1 : 1);
    };
    return [...held.tabs, ...held.rest].forEach(highlightSprite);
  };

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
