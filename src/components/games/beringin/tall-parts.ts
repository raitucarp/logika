import * as THREE from "three";
import { flatMap, map, max, some } from "lodash-es";
import { labelWidth } from "./tiers";
import type { PanelShape, TrayLook } from "./look";
import type { Specification, TaskSpecification } from "./types";
import { Rectangle, rectangleAt, screenX, size } from "./tall-screen";

interface MeasurePanelHeightInput {
  buttons: number;
  lines: number;
}

/** Seed tray: `per` columns of seeds, each name beside its pod, below `top` (screen), centred on `cx`. */
export function tallTray(
  names: string[],
  lineHeight: number,
  per: number,
  centerX: number,
  top: number
): { look: TrayLook; rectangles: Rectangle[]; bottom: number } {
  const labelWidthName = (name: string) => labelWidth(name, lineHeight);
  const width = max(map(names, labelWidthName)) ?? 1;
  const cell = 0.44 + width + 0.14;
  const tall = Math.max(lineHeight, 0.45);
  const deltaZ = (tall + 0.07) / size;
  const z0 = (0.245 + tall / 2 - top + 0.12) / size;
  const rows = Math.ceil(names.length / per);
  const at = (index: number) => {
    const rowIndex = Math.floor(index / per);
    const inRow = Math.min(per, names.length - rowIndex * per);
    return new THREE.Vector3(
      centerX + ((index % per) - (inRow - 1) / 2) * cell - (0.04 + width) / 2,
      0.08,
      z0 + rowIndex * deltaZ
    );
  };
  const createRectangle = (name: string, index: number) => {
    const point = at(index);
    const podY = screenX * point.y - size * point.z;
    return [
      rectangleAt(
        point.x + 0.24 + labelWidth(name, lineHeight) / 2,
        podY + 0.17,
        labelWidth(name, lineHeight),
        lineHeight,
        "seed"
      ),
      rectangleAt(point.x, podY + 0.17, 0.36, 0.45, "pod", false),
    ];
  };
  const rectangles = flatMap(names, createRectangle);
  const back = z0 + (rows - 1) * deltaZ;
  const block = {
    x: centerX,
    z: (z0 + back) / 2,
    width: Math.min(per, names.length) * cell + 0.1,
    depth: back - z0 + deltaZ,
  };
  const bottom = -size * (block.z + block.depth / 2);
  return {
    look: { at, nameY: 0.22, isSide: true, block },
    rectangles: [...rectangles, rectangleAt(centerX, bottom + 0.05, block.width, 0.1, "tray", false)],
    bottom,
  };
}

const createPrompt = (task: TaskSpecification) =>
  task.kind === "choose" ? [{ lines: task.prompt.length, buttons: task.options.length }] : [];
const isNotChoose = ({ kind }: TaskSpecification) => kind !== "choose";

/** Lines and button rows of the papan in every task kind a level has; the board fits the tallest. Short buttons share a row on a `wide` board. */
export function tallPanel(specification: Specification, isWide: boolean): PanelShape {
  const { sprout, prune, climb } = specification;
  const tasks = specification.tasks ?? [];
  const prompts = flatMap(tasks, createPrompt);
  const kinds = [
    ...(specification.grow ? [{ lines: 3, buttons: 0 }] : []),
    ...(sprout ? [{ lines: sprout.orders.length + 1, buttons: 0 }] : []),
    ...(prune ? [{ lines: 4, buttons: 0 }] : []),
    ...(some(tasks, isNotChoose) ? [{ lines: 4, buttons: isWide ? 1 : 2 }] : []),
    ...prompts,
    ...(climb ? [{ lines: 4, buttons: 1 }] : []),
  ];
  const row = 0.31;
  const measurePanelHeight = ({ buttons, lines }: MeasurePanelHeightInput) =>
    (buttons ? (buttons - 1) * 0.42 + 0.4 : 0) + 0.81 + (lines - 1) * row;
  const tallest = max(map(kinds, measurePanelHeight)) ?? 1.5;
  const isPaired = isWide && some(tasks, isNotChoose);
  return {
    width: isPaired ? 4.85 : 3.95,
    height: tallest,
    base: 0.1,
    titleY: -0.24,
    lineTop: 0.58,
    row,
    lines: max(map(kinds, "lines")) ?? 4,
    buttonBase: 0.3,
    buttonStep: 0.42,
    isInRow: isPaired,
  };
}

/** Screen height of the papan (posts to title) for text scale u. */
export const panelTall = ({ base, height }: PanelShape, textScale: number) =>
  screenX * (base + height + 0.3) * textScale;
