import * as THREE from "three";
import { sortBy, times } from "lodash-es";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { Picture } from "./picture-base";
import { SIZE, type Plan } from "./plan";
import { setText, sizedLabel } from "./ruler-rows";

/**
 * Marks laid over the strings: the gate post after turn ℓ, the ε band from
 * the gate to the end of the frame (green while the heard pitches fit in it,
 * red when two of them are ε or more apart), horizontal lines for targets
 * and tones with their labels on the right (pushed apart so they never
 * overlap), and the shaded region of a set such as {x : x·x < 2}.
 */

const MAX_LINES = 6;
const flat = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

export function makeMarks(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const width = plan.xR - plan.xL;
  const gate = makeBlock(0.08, plan.yT - plan.yB + 0.5, 0.08, { color: palette.soga, halftone: 0.2 }, 0.02);
  const flag = makeBlock(0.26, 0.16, 0.04, { color: palette.soga, halftone: 0.2 }, 0.02);
  flag.position.set(0.15, plan.yT - plan.yB + 0.32, 0);
  const gateGroup = addAll(new THREE.Group(), gate, flag);
  const bandMat = flat(palette.sage, 0.26);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04), bandMat);
  const edgeMat = new THREE.MeshBasicMaterial({ color: palette.sage });
  const edges = times(2, () => new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.05), edgeMat));
  const lineStyle = (color: string) => ({ color, size: SIZE.line, background: palette.paper, border: color });
  const lines = times(MAX_LINES, () => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: palette.ink }));
    bar.position.set((plan.xL + plan.xR) / 2, 0, 0.06);
    const text = sizedLabel("", lineStyle(palette.ink), plan.k);
    text.position.x = plan.lineX;
    return { bar, text, value: 0 };
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 1, 0.03), flat(palette.sage, 0.2));
  slab.position.set((plan.xL + plan.xR) / 2, 0, -0.04);
  const slabText = sizedLabel("", lineStyle(palette.sage), plan.k);
  slabText.position.x = plan.lineX;
  addAll(group, gateGroup, band, ...edges, ...lines.flatMap((l) => [l.bar, l.text]), slab, slabText);
  const life = { pic: null as Picture | null };

  const set = (pic: Picture) => {
    life.pic = pic;
    gateGroup.visible = pic.gate !== null;
    if (pic.gate !== null) gateGroup.position.set(plan.xs(pic.gate) + plan.dx / 2, plan.yB - 0.25, 0.04);
    band.visible = !!pic.band;
    edges.forEach((e) => (e.visible = !!pic.band));
    const color = pic.band?.bad ? palette.soga : palette.sage;
    bandMat.color.set(color);
    edgeMat.color.set(color);
    lines.forEach((l, i) => {
      const line = pic.lines[i];
      l.bar.visible = !!line;
      setText(l.text, line?.text ?? "", lineStyle(line ? palette[line.tone] : palette.ink));
      if (!line) return;
      (l.bar.material as THREE.MeshBasicMaterial).color.set(palette[line.tone]);
      l.value = line.value;
    });
    slab.visible = !!pic.slab;
    setText(slabText, pic.slab?.text ?? "", lineStyle(palette.sage));
  };

  /** Follows the (animated) window. */
  const place = (yOf: (v: number) => number) => {
    const pic = life.pic;
    if (!pic) return;
    if (pic.band) {
      const x0 = plan.xs(0) + pic.band.from * plan.dx;
      const [y0, y1] = [yOf(pic.band.lo), yOf(pic.band.hi)];
      band.position.set((x0 + plan.xR) / 2, (y0 + y1) / 2, 0.02);
      band.scale.set(Math.max(0.01, plan.xR - x0), Math.max(0.02, y1 - y0), 1);
      edges.forEach((e, i) => {
        e.position.set((x0 + plan.xR) / 2, i === 0 ? y0 : y1, 0.04);
        e.scale.x = Math.max(0.01, plan.xR - x0);
      });
    }
    const gap = SIZE.line * plan.k * 1.08;
    const shown = sortBy(lines.filter((l) => l.bar.visible), "value");
    shown.reduce((floor, l) => {
      l.bar.position.y = yOf(l.value);
      l.text.position.y = Math.max(l.bar.position.y, floor);
      return l.text.position.y + gap;
    }, -Infinity);
    if (pic.slab) {
      const top = yOf(pic.slab.hi);
      slab.position.y = (plan.yB + top) / 2;
      slab.scale.y = Math.max(0.01, top - plan.yB);
      slabText.position.y = top - gap / 2;
    }
  };

  return { group, set, place };
}

export type Marks = ReturnType<typeof makeMarks>;
