import * as THREE from "three";
import { difference, includes, keys } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makePulseMaterial, makeRisoMaterial } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { MORI, type ClothBuild } from "./cloth";
import { createClothMarks } from "./cloth-marks";
import { pairsOf, type Dots } from "./dots";
import type { Labels } from "./types";
import { dotGeometry, readKey, ringGeometry, setNodeVisible, WAX } from "./cloth-view-helpers";

export interface Glow {
  readonly kind: "cell" | "col" | "row";
  readonly column?: string;
  readonly row?: string;
}

interface ShownState {
  cut: string[];
  isDyed: boolean;
}

export function createClothView(build: ClothBuild, palette: GamePalette, labels: Labels, tween: Tweener) {
  const { to } = tween;
  const { ink, gold, nila } = palette;
  const { look, strips, columnLabels, group } = build;
  const { columns, rows } = look.cloth;
  const { cellWidth, cellHeight } = look;
  const waxMaterial = makeRisoMaterial({ color: WAX, halftone: 0.2, emissive: "#6b4a10", emissiveIntensity: 0.25 });
  const ringMaterial = makeRisoMaterial({ color: ink, halftone: 0 });
  const dots = new Map<string, THREE.Group>();
  const shown: ShownState = { cut: [], isDyed: false };
  const marks = createClothMarks(build, palette, labels);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), makePulseMaterial(gold));
  glow.visible = false;
  glow.userData.noFrame = true;
  group.add(glow);

  const at = (column: string, row: string) =>
    new THREE.Vector3((columns.indexOf(column) + 0.5) * cellWidth, (rows.indexOf(row) + 0.5) * cellHeight, 0.07);

  const makeDot = (column: string, row: string, isFixed: boolean) => {
    const group = new THREE.Group();
    const drop = new THREE.Mesh(dotGeometry, waxMaterial);
    drop.scale.set(1, 1, 0.45);
    drop.castShadow = true;
    group.add(drop);
    if (isFixed) group.add(new THREE.Mesh(ringGeometry, ringMaterial));
    group.position.copy(at(column, row));
    group.scale.setScalar(cellWidth);
    strips[column]?.group.add(group);
    group.position.x -= columns.indexOf(column) * cellWidth;
    return group;
  };

  const setDots = (otherDots: Dots, fixed: string[], shouldAnimate: boolean) => {
    const want = pairsOf(columns, otherDots).map(readKey);
    const removeDot = (key: string) => {
      const group = dots.get(key);
      dots.delete(key);
      if (!group) return;
      if (!shouldAnimate) return void group.removeFromParent();
      const removeFromParentForSetDots = () => group.removeFromParent();
      void to(group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.22).then(removeFromParentForSetDots);
    };
    difference([...dots.keys()], want).forEach(removeDot);
    const addDot = (character: string) => {
      const [column, row] = character.split("|");
      const dot = makeDot(column, row, includes(fixed, character));
      dots.set(character, dot);
      if (!shouldAnimate) return;
      dot.scale.setScalar(0.01);
      void to(dot.scale, { x: cellWidth, y: cellWidth, z: cellWidth }, 0.3, EASE.outBack);
    };
    difference(want, [...dots.keys()]).forEach(addDot);
  };

  const setCut = (cut: string[], shouldAnimate: boolean) => {
    const cutColumnStrip = (column: string) => {
      const strip = strips[column];
      columnLabels[column].visible = false;
      if (!strip) return;
      // The picker skips only hidden meshes (not hidden parents), so every piece of the strip is hidden.
      const hide = () => strip.group.traverse(setNodeVisible);
      if (!shouldAnimate) return hide();
      void to(strip.group.position, { y: -0.9 }, 0.45, EASE.inOutCubic).then(hide);
    };
    difference(cut, shown.cut).forEach(cutColumnStrip);
    shown.cut = cut;
  };

  /** The dye bath: the mori takes the dye, the wax resists it and stays pale. */
  const setDyed = (isDyed: boolean, shouldAnimate: boolean) => {
    if (isDyed === shown.isDyed) return;
    shown.isDyed = isDyed;
    const cloth = new THREE.Color(isDyed ? nila : MORI);
    const wax = new THREE.Color(isDyed ? MORI : WAX);
    const dyeStrip = (column: string) => {
      const { color } = strips[column].material;
      if (shouldAnimate) void to(color, { r: cloth.r, g: cloth.g, b: cloth.b }, 0.9, EASE.inOutCubic);
      else color.copy(cloth);
    };
    keys(strips).forEach(dyeStrip);
    if (shouldAnimate) void to(waxMaterial.color, { r: wax.r, g: wax.g, b: wax.b }, 0.9);
    else waxMaterial.color.copy(wax);
  };

  const setGlow = (otherGlow: Glow | null) => {
    glow.visible = !!otherGlow;
    if (!otherGlow) return;
    const column = otherGlow.column ? columns.indexOf(otherGlow.column) : 0;
    const row = otherGlow.row ? rows.indexOf(otherGlow.row) : 0;
    const whenCell = () => [cellWidth, cellHeight, (column + 0.5) * cellWidth, (row + 0.5) * cellHeight];
    const whenColumn = () => [
      cellWidth,
      rows.length * cellHeight,
      (column + 0.5) * cellWidth,
      (rows.length * cellHeight) / 2,
    ];
    const whenRow = () => [
      columns.length * cellWidth,
      cellHeight,
      (columns.length * cellWidth) / 2,
      (row + 0.5) * cellHeight,
    ];
    const [width, height, x, y] = match(otherGlow.kind)
      .with("cell", whenCell)
      .with("col", whenColumn)
      .with("row", whenRow)
      .exhaustive();
    glow.scale.set(width * 0.96, height * 0.94, 1);
    glow.position.set(x, y, 0.04);
  };

  return { at, setDots, ...marks, setCut, setDyed, setGlow };
}

export type ClothView = ReturnType<typeof createClothView>;
