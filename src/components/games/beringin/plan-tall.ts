import * as THREE from "three";
import { fromPairs, map, max, min, some, sortBy } from "lodash-es";
import { TEXT } from "./layout";
import { panelTall, tallPanel, tallTray } from "./tall-parts";
import { BUD, rectangleAt, stepOf, screenX, size, type Rectangle } from "./tall-screen";
import { tallClimb } from "./tall-climb";
import { clash, type Node } from "./tall-tree";
import { labelWidth, smallestScale } from "./tiers";
import { shortNames } from "./text";
import { leavesOf, sortedNames, treeOf } from "./tree";
import type { Plan, ScreenBox } from "./look";
import type { Labels, Specification } from "./types";
import { createTallGeometry, makeVector } from "./tall-geometry";

/**
 * The tall (portrait) arrangement of a level: the banyan on top with its
 * crowded name rows stacked in tiers, the seed tray in short rows in front
 * of the soil, and a wide, short papan in front of everything, so the whole
 * diorama is a narrow column that fills a phone's width.
 */

export interface TallOptions {
  /** Text scale. */
  readonly textScale: number;
  /** Most label tiers per knot row. */
  readonly tiers: number;
  /** Seed columns in the tray. */
  readonly per: number;
  /** A papan wide enough for two buttons side by side. */
  readonly isWide: boolean;
  /** Bonar's children alternate heights, so their columns can be narrow. */
  readonly isStagger: boolean;
  /** Wide canvases: the papan stands right of the banyan (full names); tall ones: in front of the tray (short names). */
  readonly isSide: boolean;
}

export function tallPlan(
  specification: Specification,
  labels: Labels,
  tallOptions: TallOptions
): Plan & { rectangles: Rectangle[]; isClean: boolean; score: { pixels: number; unitPixels: number } } {
  const { textScale, tiers, isStagger, per, isWide } = tallOptions;
  const { sprout, tasks } = specification;
  const lineHeight = TEXT.knot * textScale;
  const step = stepOf(lineHeight);
  const tree = specification.knots ? treeOf(specification.knots) : null;
  const sproutSpecification = sprout;
  const base = sproutSpecification?.base ?? "binary";
  const tagged = some(tasks ?? [], { kind: "branches" }) && tree ? leavesOf(tree) : [];
  const short = tree && !tallOptions.isSide ? shortNames(tree, labels.honorifics) : {};
  const shown = (id: string, text: string) => short[id] ?? text;
  const shortTree = tree ? { ...tree, label: { ...tree.label, ...short } } : null;
  const { nodes, nameY, geometry } = createTallGeometry({
    shortTree,
    lineHeight,
    tiers,
    shown,
    base,
    tree,
    sproutSpecification,
    tagged,
    textScale,
    step,
  });
  const low = (2 * BUD + 0.06) / screenX;
  const isRowHeightClear = (rowHeight: number) => !clash(geometry(rowHeight).rectangles);
  const deltaY = nodes.length === 0 || !clash(geometry(low).rectangles) ? low : smallestScale(low, 4, isRowHeightClear);
  const knotGeometry = geometry(deltaY);
  const toKnotPositionEntry = ({ id, column, depth }: Node): [string, THREE.Vector3] => [
    id,
    knotGeometry.at(column, depth),
  ];
  const position = tree ? fromPairs(map(nodes, toKnotPositionEntry)) : {};
  const readIdY = (id: string) => position[id].y;
  const rootX = tree ? (position[sortBy(tree.ids, readIdY)[0]]?.x ?? 0) : 0;
  const signWidth = labelWidth(labels.soilSign, TEXT.tag * textScale);
  const signAt = makeVector(-(0.75 + signWidth / 2), 0.3, 0.2);
  const soil = [
    rectangleAt(rootX, -0.1, 1.4, 0.6, "mound", false),
    ...(specification.grow
      ? [rectangleAt(rootX + signAt.x, screenX * 0.3 - size * 0.2, signWidth, TEXT.tag * textScale, "sign")]
      : []),
  ];
  const climb = tallClimb(specification, labels, lineHeight, isStagger);
  const play = [...knotGeometry.rectangles, ...soil, ...(specification.climb ? climb.rectangles : [])];
  const centerX = ((min(map(play, "x0")) ?? 0) + (max(map(play, "x1")) ?? 0)) / 2;
  const floor = min(map(play, "y0")) ?? 0;
  const readShownName = (id: string) => shown(id, tree?.label[id] ?? id);
  const names = tree && specification.grow ? map(sortedNames(tree, tree.ids), readShownName) : [];
  const tray = tallTray(names, lineHeight, Math.min(per, Math.max(1, names.length)), centerX, floor);
  const panel = tallPanel(specification, isWide);
  const height = panelTall(panel, textScale);
  const front = names.length ? tray.bottom : floor;
  const panelZ = tallOptions.isSide ? 0 : (height - front + 0.12) / size;
  const pixels = tallOptions.isSide ? (max(map(play, "x1")) ?? 0) + 0.35 + (panel.width * textScale) / 2 : centerX;
  const rectangles = [
    ...play,
    ...(names.length ? tray.rectangles : []),
    rectangleAt(pixels, -size * panelZ + height / 2, panel.width * textScale, height, "panel", false),
  ];
  const box: ScreenBox = {
    screenX0: min(map(rectangles, "x0")) ?? -3,
    screenX1: max(map(rectangles, "x1")) ?? 3,
    screenY0: min(map(rectangles, "y0")) ?? -3,
    screenY1: max(map(rectangles, "y1")) ?? 3,
  };
  const isOutsideClimb = (rectangle: Rectangle) => !climb.rectangles.includes(rectangle);
  return {
    ui: textScale,
    step,
    tree,
    positions: position,
    addressAt: knotGeometry.addressAt,
    dotAt: knotGeometry.dotAt,
    nameY,
    shown,
    ghostY: nameY,
    tagY: () => 0,
    signAt,
    tray: tray.look,
    climb: climb.look,
    panel,
    panelAt: makeVector(pixels, 0, panelZ),
    roster: panel.lines,
    scenery: {
      x0: box.screenX0 - 0.6,
      x1: box.screenX1 + 0.6,
      z1: tallOptions.isSide ? 0.7 - front / size : panelZ + 0.7,
      props: [],
    },
    box,
    rectangles,
    isClean:
      !clash(rectangles.filter(isOutsideClimb), 0) &&
      !(specification.climb && clash([...climb.rectangles, ...rectangles.slice(-1)], 0)),
    score: { pixels: 0, unitPixels: 0 },
  };
}
