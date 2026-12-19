import * as THREE from "three";
import { difference, includes, keys } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makePulseMaterial, makeRisoMaterial } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { MORI, type ClothBuild } from "./cloth";
import { createClothMarks } from "./cloth-marks";
import { pairsOf, type Dots } from "./rules";
import { keyOf } from "./state";
import type { Labels } from "./types";

/**
 * Keeps one gawangan in step with the session: wax dots (pattern dots wear
 * a ring), the dye bath, columns cut away and the hover glow (the labels'
 * marks live in cloth-marks.ts).
 */

const WAX = "#e3b448";
const dotGeo = new THREE.SphereGeometry(0.2, 16, 10);
const ringGeo = new THREE.TorusGeometry(0.25, 0.035, 6, 24);

export interface Glow {
  readonly kind: "cell" | "col" | "row";
  readonly col?: string;
  readonly row?: string;
}

interface ShownState {
  cut: string[];
  isDyed: boolean;
}

export function createClothView(build: ClothBuild, palette: GamePalette, labels: Labels, tween: Tweener) {
  const { to } = tween;
  const { ink, gold, nila } = palette;
  const { look, strips, colLabels, group } = build;
  const { cols, rows } = look.cloth;
  const { cw, ch } = look;
  const waxMat = makeRisoMaterial({ color: WAX, halftone: 0.2, emissive: "#6b4a10", emissiveIntensity: 0.25 });
  const ringMat = makeRisoMaterial({ color: ink, halftone: 0 });
  const dots = new Map<string, THREE.Group>();
  const shown: ShownState = { cut: [], isDyed: false };
  const marks = createClothMarks(build, palette, labels);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), makePulseMaterial(gold));
  glow.visible = false;
  glow.userData.noFrame = true;
  group.add(glow);

  const at = (col: string, row: string) => new THREE.Vector3((cols.indexOf(col) + 0.5) * cw, (rows.indexOf(row) + 0.5) * ch, 0.07);

  const makeDot = (col: string, row: string, isFixed: boolean) => {
    const group = new THREE.Group();
    const drop = new THREE.Mesh(dotGeo, waxMat);
    drop.scale.set(1, 1, 0.45);
    drop.castShadow = true;
    group.add(drop);
    if (isFixed) group.add(new THREE.Mesh(ringGeo, ringMat));
    group.position.copy(at(col, row));
    group.scale.setScalar(cw);
    strips[col]?.group.add(group);
    group.position.x -= cols.indexOf(col) * cw;
    return group;
  };

  const setDots = (otherDots: Dots, fixed: string[], shouldAnimate: boolean) => {
    const want = pairsOf(cols, otherDots).map(([c, r]) => keyOf(c, r));
    difference([...dots.keys()], want).forEach((key) => {
      const group = dots.get(key);
      dots.delete(key);
      if (!group) return;
      if (!shouldAnimate) return void group.removeFromParent();
      void to(group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.22).then(() => group.removeFromParent());
    });
    difference(want, [...dots.keys()]).forEach((character) => {
      const [c, r] = character.split("|");
      const dot = makeDot(c, r, includes(fixed, character));
      dots.set(character, dot);
      if (!shouldAnimate) return;
      dot.scale.setScalar(0.01);
      void to(dot.scale, { x: cw, y: cw, z: cw }, 0.3, EASE.outBack);
    });
  };

  const setCut = (cut: string[], shouldAnimate: boolean) => {
    difference(cut, shown.cut).forEach((col) => {
      const strip = strips[col];
      colLabels[col].visible = false;
      if (!strip) return;
      // The picker skips only hidden meshes (not hidden parents), so every piece of the strip is hidden.
      const hide = () => strip.group.traverse((node) => void (node.visible = false));
      if (!shouldAnimate) return hide();
      void to(strip.group.position, { y: -0.9 }, 0.45, EASE.inOutCubic).then(hide);
    });
    shown.cut = cut;
  };

  /** The dye bath: the mori takes the dye, the wax resists it and stays pale. */
  const setDyed = (isDyed: boolean, shouldAnimate: boolean) => {
    if (isDyed === shown.isDyed) return;
    shown.isDyed = isDyed;
    const cloth = new THREE.Color(isDyed ? nila : MORI);
    const wax = new THREE.Color(isDyed ? MORI : WAX);
    keys(strips).forEach((col) => {
      const { color } = strips[col].material;
      if (shouldAnimate) void to(color, { r: cloth.r, g: cloth.g, b: cloth.b }, 0.9, EASE.inOutCubic);
      else color.copy(cloth);
    });
    if (shouldAnimate) void to(waxMat.color, { r: wax.r, g: wax.g, b: wax.b }, 0.9);
    else waxMat.color.copy(wax);
  };

  const setGlow = (otherGlow: Glow | null) => {
    glow.visible = !!otherGlow;
    if (!otherGlow) return;
    const c = otherGlow.col ? cols.indexOf(otherGlow.col) : 0;
    const r = otherGlow.row ? rows.indexOf(otherGlow.row) : 0;
    const [w, h, x, y] = match(otherGlow.kind)
      .with("cell", () => [cw, ch, (c + 0.5) * cw, (r + 0.5) * ch])
      .with("col", () => [cw, rows.length * ch, (c + 0.5) * cw, (rows.length * ch) / 2])
      .with("row", () => [cols.length * cw, ch, (cols.length * cw) / 2, (r + 0.5) * ch])
      .exhaustive();
    glow.scale.set(w * 0.96, h * 0.94, 1);
    glow.position.set(x, y, 0.04);
  };

  return { at, setDots, ...marks, setCut, setDyed, setGlow };
}

export type ClothView = ReturnType<typeof createClothView>;
