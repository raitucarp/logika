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

interface MarksLife {
  pic: Picture | null;
}

export function makeMarks(plan: Plan, palette: GamePalette) {
  const { soga, sage, paper, ink } = palette;
  const { xR, xL, yT, yB, lineX, xs, dx } = plan;
  const group = new THREE.Group();
  const width = xR - xL;
  const gate = makeBlock(0.08, yT - yB + 0.5, 0.08, { color: soga, halftone: 0.2 }, 0.02);
  const flag = makeBlock(0.26, 0.16, 0.04, { color: soga, halftone: 0.2 }, 0.02);
  flag.position.set(0.15, yT - yB + 0.32, 0);
  const gateGroup = addAll(new THREE.Group(), gate, flag);
  const bandMat = flat(sage, 0.26);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04), bandMat);
  const edgeMat = new THREE.MeshBasicMaterial({ color: sage });
  const edges = times(2, () => new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.05), edgeMat));
  const lineStyle = (color: string) => ({ color, size: SIZE.line, background: paper, border: color });
  const lines = times(MAX_LINES, () => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: ink }));
    bar.position.set((xL + xR) / 2, 0, 0.06);
    const text = sizedLabel("", lineStyle(ink), plan.k);
    text.position.x = lineX;
    return { bar, text, value: 0 };
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 1, 0.03), flat(sage, 0.2));
  slab.position.set((xL + xR) / 2, 0, -0.04);
  const slabText = sizedLabel("", lineStyle(sage), plan.k);
  slabText.position.x = lineX;
  addAll(group, gateGroup, band, ...edges, ...lines.flatMap(({ bar, text }) => [bar, text]), slab, slabText);
  const life: MarksLife = { pic: null };

  const set = (pic: Picture) => {
    life.pic = pic;
    gateGroup.visible = pic.gate !== null;
    if (pic.gate !== null) gateGroup.position.set(xs(pic.gate) + dx / 2, yB - 0.25, 0.04);
    band.visible = !!pic.band;
    edges.forEach((edge) => (edge.visible = !!pic.band));
    const color = pic.band?.isBad ? soga : sage;
    bandMat.color.set(color);
    edgeMat.color.set(color);
    lines.forEach((l, index) => {
      const { bar } = l;
      const line = pic.lines[index];
      bar.visible = !!line;
      setText(l.text, line?.text ?? "", lineStyle(line ? palette[line.tone] : ink));
      if (!line) return;
      bar.material.color.set(palette[line.tone]);
      l.value = line.value;
    });
    slab.visible = !!pic.slab;
    setText(slabText, pic.slab?.text ?? "", lineStyle(sage));
  };

  /** Follows the (animated) window. */
  const place = (yOf: (v: number) => number) => {
    const { pic } = life;
    if (!pic) return;
    if (pic.band) {
      const x0 = xs(0) + pic.band.from * dx;
      const [y0, y1] = [yOf(pic.band.lo), yOf(pic.band.hi)];
      band.position.set((x0 + xR) / 2, (y0 + y1) / 2, 0.02);
      band.scale.set(Math.max(0.01, xR - x0), Math.max(0.02, y1 - y0), 1);
      edges.forEach(({ position, scale }, index) => {
        position.set((x0 + xR) / 2, index === 0 ? y0 : y1, 0.04);
        scale.x = Math.max(0.01, xR - x0);
      });
    }
    const gap = SIZE.line * plan.k * 1.08;
    const shown = sortBy(lines.filter(({ bar }) => bar.visible), "value");
    shown.reduce((floor, l) => {
      const { bar } = l;
      bar.position.y = yOf(l.value);
      l.text.position.y = Math.max(bar.position.y, floor);
      return l.text.position.y + gap;
    }, -Infinity);
    if (pic.slab) {
      const top = yOf(pic.slab.hi);
      slab.position.y = (yB + top) / 2;
      slab.scale.y = Math.max(0.01, top - yB);
      slabText.position.y = top - gap / 2;
    }
  };

  return { group, set, place };
}

export type Marks = ReturnType<typeof makeMarks>;
