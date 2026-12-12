import * as THREE from "three";
import { flatMap, forEach, includes, map, max } from "lodash-es";
import { EASE, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { makePlaque, type Plaque } from "./plaque";
import { dropObject, dropSprite, textSprite } from "./sprites";
import { fill, toolWords } from "./text";
import type { Layout } from "./layout";
import type { DecodeOrder, Labels, Spec, ToolKind } from "./types";

/**
 * The tool rack beyond the mat's right corner (one plaque per tool, with its
 * uses left) and the kentongan for delivering the mat. While an old mat is
 * being read, the rack shows the possible readings instead of the tools.
 */

const GAP = 0.44;
/** Lowest plaque height: keeps the rack clear of the column beam's name sign. */
const BASE_Y = 1.25;
const SCREEN_RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);
const WOOD = "#7a5236";

export function buildRack(root: THREE.Group, spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, tween: Tweener, k: number) {
  const group = new THREE.Group();
  group.position.copy(layout.rack);
  root.add(group);
  const rows = Math.max(spec.tools.length, max(map(spec.orders, (o) => (o.kind === "decode" ? o.choices.length : 0))) ?? 0, 1);
  const yAt = (idx: number) => BASE_Y + (rows - 1 - idx) * GAP * k;
  const top = yAt(0) + 0.35;
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });
  const pole = (dx: number) => {
    const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, top, 8), wood));
    m.position.copy(SCREEN_RIGHT.clone().multiplyScalar(dx)).setY(top / 2);
    return m;
  };
  group.add(pole(-1.1), pole(1.1));

  const style = (on: boolean, empty: boolean) => ({
    color: on ? palette.paper : empty ? palette.inkSoft : palette.ink,
    background: on ? palette.nila : palette.paper,
    border: on ? palette.gold : palette.ink,
    size: 0.28 * k,
  });
  const toolText = (kind: ToolKind, n: number) => fill(toolWords(kind, labels).plaque, { n, a: spec.name });
  const tools: Plaque[] = map(spec.tools, (t, idx) => {
    const p = makePlaque(toolText(t.kind, t.uses), style(false, false), { tool: t.kind, note: toolWords(t.kind, labels).note });
    p.group.position.y = yAt(idx);
    group.add(p.group);
    return p;
  });

  const setTools = (active: ToolKind, uses: Partial<Record<ToolKind, number>>) =>
    forEach(spec.tools, (t, idx) => tools[idx].set(toolText(t.kind, uses[t.kind] ?? 0), style(t.kind === active, (uses[t.kind] ?? 0) <= 0)));

  // Readings of an old mat (decode orders) replace the tools while shown.
  const choiceText = (sign: string, idx: number, wrong: boolean) => fill(wrong ? labels.choiceWrong : labels.choiceSign, { n: idx + 1, sign });
  const view = { choices: [] as Plaque[] };
  const showChoices = (order: DecodeOrder | null, wrong: number[]) => {
    forEach(view.choices, (p) => dropObject(p.group));
    forEach(tools, (p) => (p.group.visible = !order));
    view.choices = map(order?.choices ?? [], (c, idx) => {
      const bad = includes(wrong, idx);
      const p = makePlaque(choiceText(c.sign, idx, bad), style(false, bad), { choice: idx, note: "" });
      p.group.position.y = yAt(idx);
      group.add(p.group);
      return p;
    });
  };

  // Framing: the widest plaque the rack will ever show.
  const texts = [
    ...map(spec.tools, (t) => toolText(t.kind, t.uses)),
    ...flatMap(spec.orders, (o) => (o.kind === "decode" ? map(o.choices, (c, i) => choiceText(c.sign, i, true)) : [])),
  ];
  const widths = map(texts, (t) => {
    const s = textSprite(t, style(false, false));
    const w = s.scale.x;
    dropSprite(s);
    return w;
  });
  const maxW = (max(widths) ?? 2.4) + 0.35;
  const extent = flatMap([BASE_Y - 0.3, top + 0.1], (y) => map([-1, 1], (s) => layout.rack.clone().addScaledVector(SCREEN_RIGHT, (s * maxW) / 2).setY(y)));

  // The kentongan (hollow log drum) that calls the customer to inspect the mat.
  const bell = new THREE.Group();
  bell.position.copy(layout.bell);
  const frame = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), wood));
  frame.position.y = 0.57;
  const log = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.62, 12), makeRisoMaterial({ color: "#a0683f", halftone: 0.4 })));
  log.position.set(0.17, 0.62, 0.17);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.05), makeRisoMaterial({ color: palette.ink }));
  slit.position.set(0.3, 0.62, 0.3);
  const bellPlaque = makePlaque(labels.bellSign, { color: palette.paper, background: palette.soga, border: palette.ink, size: 0.3 * k }, { deliver: true, note: labels.bellNote });
  bellPlaque.group.position.y = 1.45;
  bell.add(frame, log, slit, bellPlaque.group);
  root.add(bell);

  const ring = () =>
    void tween.to(log.rotation, { z: 0.35 }, 0.1).then(() => tween.to(log.rotation, { z: 0 }, 0.35, EASE.outBounce));

  const targets = () => [...(view.choices.length ? map(view.choices, "group") : map(tools, "group")), bellPlaque.group];

  return { setTools, showChoices, ring, targets, extent, sprites: [bellPlaque.sprite] };
}

export type Rack = ReturnType<typeof buildRack>;
