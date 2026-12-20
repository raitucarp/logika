import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import type { Head } from "./ribbon-types";
import { WOOD } from "./door-kit";
import { type Plan } from "./plan";
import { ROW } from "./plan-rows";
import type { Target } from "./state";
import { dropObject, label, measure } from "./sprites";
import { wrapLines } from "./text";
import { addAll } from "@/lib/three-add";
import { createBoardLook } from "./board-look";
import type { DrawFunction } from "./board-ribbon";
import { createBoardRibbon } from "./board-ribbon";

type Index = 0 | 1 | 2;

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

type HotFunction = (target: Target) => boolean;

export function makeBoard(plan: Plan, palette: GamePalette) {
  const { soga, gold, ink, paper, nila, inkSoft, paperDeep } = palette;
  const { textSize, board, chipWidth } = plan;
  const { width, height, top, z, innerWidth } = board;
  const bottom = top - height;
  /** Board-local height of a screen height. */
  const yOf = (screenY: number) => (screenY - bottom) / 0.8165;
  const group = new THREE.Group();
  group.position.set(0, 0, z);
  const plankHeight = height / 0.8165;
  const plank = makeBlock(width, plankHeight, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  plank.position.set(0, 0, -0.06);
  const createBand = (color: string, index: Index) => {
    const block = makeBlock(width + 0.12, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, plankHeight + 0.01 + index * 0.07, 0);
    return block;
  };
  const bands = map([soga, gold, ink], createBand);
  const postGeometry = new THREE.CylinderGeometry(0.08, 0.09, plankHeight + 0.3, 7);
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, makeRisoMaterial({ color: WOOD })));
    mesh.position.set((side * width) / 2, (plankHeight + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  group.add(plank, ...bands, ...posts);
  const { look, make, lay } = createBoardLook({ paper, nila, ink, soga, inkSoft, paperDeep, gold, textSize, yOf });

  const held: BoardHeld = { keys: ["", "", ""], parts: [[], [], []] };
  const swap = (index: number, key: string, draw: DrawFunction) => {
    if (held.keys[index] === key) return;
    held.parts[index].forEach(dropObject);
    held.keys[index] = key;
    held.parts[index] = draw();
    addAll(group, ...held.parts[index]);
  };

  const linesTop = top - textSize * (ROW.pad + ROW.title);
  const ribbonTop = linesTop - textSize * (ROW.line * board.lines + ROW.gap);
  const controlTop = ribbonTop - textSize * (ROW.turn + ROW.chip + ROW.gap);

  const showHead = (head: Head) => {
    const createHeadSprites = () => {
      const title = label(head.title, {
        ...look("start"),
        color: paper,
        background: ink,
        border: gold,
        size: textSize,
      });
      title.position.set(0, yOf(top - textSize * (ROW.pad + ROW.title / 2)) + 0.04, 0.1);
      const createLine = (text: string, index: number) => {
        const sprite = label(text, { color: ink, size: textSize });
        sprite.position.set(0, yOf(linesTop - textSize * ROW.line * (index + 0.5)), 0.1);
        return sprite;
      };
      const lines = map(wrapLines(head.lines, innerWidth, textSize, measure), createLine);
      return [title, ...lines];
    };
    return swap(0, JSON.stringify(head), createHeadSprites);
  };
  const { showRibbon, showControls } = createBoardRibbon({
    make,
    chipWidth,
    lay,
    ribbonTop,
    textSize,
    swap,
    innerWidth,
    controlTop,
  });

  /** The hovered item grows a little. */
  const highlight = (hot: HotFunction) => {
    const highlightPart = (part: THREE.Sprite[]) => {
      const scaleHoveredSprite = (sprite: THREE.Sprite) =>
        sprite.scale.copy(baseScaleOf(sprite)).multiplyScalar(sprite.userData.pick && hot(sprite.userData) ? 1.1 : 1);
      return part.forEach(scaleHoveredSprite);
    };
    return held.parts.forEach(highlightPart);
  };

  /** Site position of a ribbon chip (for floating words). */
  const chipAt = (index: number) => {
    const isRibbonChip = ({ userData, position }: THREE.Sprite) =>
      userData.chip === index && position.y < yOf(ribbonTop - textSize * ROW.turn);
    const sprite = held.parts[1].find(isRibbonChip);
    return sprite ? group.localToWorld(sprite.position.clone()) : null;
  };

  return { group, showHead, showRibbon, showControls, highlight, chipAt, dispose: () => postGeometry.dispose() };
}

export type Board = ReturnType<typeof makeBoard>;
