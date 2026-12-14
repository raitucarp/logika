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
  kind: "cell" | "col" | "row";
  col?: string;
  row?: string;
}

export function createClothView(build: ClothBuild, palette: GamePalette, labels: Labels, tween: Tweener) {
  const { look, strips, colLabels, group } = build;
  const { cols, rows } = look.cloth;
  const { cw, ch } = look;
  const waxMat = makeRisoMaterial({ color: WAX, halftone: 0.2, emissive: "#6b4a10", emissiveIntensity: 0.25 });
  const ringMat = makeRisoMaterial({ color: palette.ink, halftone: 0 });
  const dots = new Map<string, THREE.Group>();
  const shown = { cut: [] as string[], dyed: false };
  const marks = createClothMarks(build, palette, labels);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), makePulseMaterial(palette.gold));
  glow.visible = false;
  glow.userData.noFrame = true;
  group.add(glow);

  const at = (col: string, row: string) => new THREE.Vector3((cols.indexOf(col) + 0.5) * cw, (rows.indexOf(row) + 0.5) * ch, 0.07);

  const makeDot = (col: string, row: string, fixed: boolean) => {
    const g = new THREE.Group();
    const drop = new THREE.Mesh(dotGeo, waxMat);
    drop.scale.set(1, 1, 0.45);
    drop.castShadow = true;
    g.add(drop);
    if (fixed) g.add(new THREE.Mesh(ringGeo, ringMat));
    g.position.copy(at(col, row));
    g.scale.setScalar(cw);
    strips[col]?.group.add(g);
    g.position.x -= cols.indexOf(col) * cw;
    return g;
  };

  const setDots = (d: Dots, fixed: string[], animate: boolean) => {
    const want = pairsOf(cols, d).map(([c, r]) => keyOf(c, r));
    difference([...dots.keys()], want).forEach((k) => {
      const g = dots.get(k);
      dots.delete(k);
      if (!g) return;
      if (!animate) return void g.removeFromParent();
      void tween.to(g.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.22).then(() => g.removeFromParent());
    });
    difference(want, [...dots.keys()]).forEach((k) => {
      const [c, r] = k.split("|");
      const g = makeDot(c, r, includes(fixed, k));
      dots.set(k, g);
      if (!animate) return;
      g.scale.setScalar(0.01);
      void tween.to(g.scale, { x: cw, y: cw, z: cw }, 0.3, EASE.outBack);
    });
  };

  const setCut = (cut: string[], animate: boolean) => {
    difference(cut, shown.cut).forEach((col) => {
      const s = strips[col];
      colLabels[col].visible = false;
      if (!s) return;
      // The picker skips only hidden meshes (not hidden parents), so every piece of the strip is hidden.
      const hide = () => s.group.traverse((o) => void (o.visible = false));
      if (!animate) return hide();
      void tween.to(s.group.position, { y: -0.9 }, 0.45, EASE.inOutCubic).then(hide);
    });
    shown.cut = cut;
  };

  /** The dye bath: the mori takes the dye, the wax resists it and stays pale. */
  const setDyed = (dyed: boolean, animate: boolean) => {
    if (dyed === shown.dyed) return;
    shown.dyed = dyed;
    const cloth = new THREE.Color(dyed ? palette.nila : MORI);
    const wax = new THREE.Color(dyed ? MORI : WAX);
    keys(strips).forEach((col) => {
      const m = strips[col].material.color;
      if (animate) void tween.to(m, { r: cloth.r, g: cloth.g, b: cloth.b }, 0.9, EASE.inOutCubic);
      else m.copy(cloth);
    });
    if (animate) void tween.to(waxMat.color, { r: wax.r, g: wax.g, b: wax.b }, 0.9);
    else waxMat.color.copy(wax);
  };

  const setGlow = (g: Glow | null) => {
    glow.visible = !!g;
    if (!g) return;
    const c = g.col ? cols.indexOf(g.col) : 0;
    const r = g.row ? rows.indexOf(g.row) : 0;
    const [w, h, x, y] = match(g.kind)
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
