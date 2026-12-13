import * as THREE from "three";
import { flatMap, forEach, includes, map, max } from "lodash-es";
import { EASE, makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { makePlaque, type Plaque } from "./plaque";
import { dropObject, dropSprite, textSprite } from "./sprites";
import { choiceText, toolText, toolWords } from "./text";
import { FRONT, onPlank, RISE, type Layout, type TextSizes } from "./layout";
import type { Plan } from "./portrait";
import type { Rect } from "./shapes";
import type { DecodeOrder, Labels, Spec, ToolKind } from "./types";

/**
 * The tool rack beyond the mat's right corner (one plaque per tool, with its
 * uses left) and the kentongan for delivering the mat. While an old mat is
 * being read, the rack shows the possible readings instead of the tools.
 * On phones the plaques hang two by two on a plank below the loom (the
 * phone plan's cells), the bell plaque last, without poles or drum.
 */

const GAP = 0.44;
/** Lowest plaque height: keeps the rack clear of the column beam's name sign. */
const BASE_Y = 1.25;
const SCREEN_RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);
const WOOD = "#7a5236";

export function buildRack(root: THREE.Group, spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, tween: Tweener, text: TextSizes, phone: Plan | null) {
  const group = new THREE.Group();
  root.add(group);
  const rows = Math.max(spec.tools.length, max(map(spec.orders, (o) => (o.kind === "decode" ? o.choices.length : 0))) ?? 0, 1);
  const yAt = (idx: number) => BASE_Y + (rows - 1 - idx) * GAP;
  const top = yAt(0) + 0.35;
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });
  const pole = (dx: number) => {
    const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, top, 8), wood));
    m.position.copy(SCREEN_RIGHT.clone().multiplyScalar(dx)).setY(top / 2);
    return m;
  };
  /** Phone: a point on the rack plank (standing on the yard below the loom), in front of the plank. */
  const base = phone ? phone.rackPlank.cy - phone.rackPlank.h / 2 : 0;
  const onRack = (r: Rect) => onPlank(r.cx, r.cy, base).add(FRONT);
  if (phone) {
    const { rackPlank: r } = phone;
    const plank = makeBlock(r.w, r.h / RISE, 0.08, { color: "#9a6a44", halftone: 0.4 }, 0.04);
    plank.rotation.y = Math.PI / 4;
    plank.position.copy(onPlank(r.cx, base, base));
    group.add(plank);
  } else {
    group.position.copy(layout.rack);
    group.add(pole(-1.1), pole(1.1));
  }
  /** Where the plaque of slot `idx` hangs. */
  const place = (p: Plaque, idx: number) =>
    phone ? p.group.position.copy(onRack(phone.slots[idx])) : p.group.position.setY(yAt(idx));

  const style = (on: boolean, empty: boolean) => ({
    color: on ? palette.paper : empty ? palette.inkSoft : palette.ink,
    background: on ? palette.nila : palette.paper,
    border: on ? palette.gold : palette.ink,
    size: text.tool,
  });
  const toolLine = (kind: ToolKind, n: number) => toolText(kind, n, spec, labels);
  const tools: Plaque[] = map(spec.tools, (t, idx) => {
    const p = makePlaque(toolLine(t.kind, t.uses), style(false, false), { tool: t.kind, note: toolWords(t.kind, labels).note });
    place(p, idx);
    group.add(p.group);
    return p;
  });

  const setTools = (active: ToolKind, uses: Partial<Record<ToolKind, number>>) =>
    forEach(spec.tools, (t, idx) => tools[idx].set(toolLine(t.kind, uses[t.kind] ?? 0), style(t.kind === active, (uses[t.kind] ?? 0) <= 0)));

  // Readings of an old mat (decode orders) replace the tools while shown.
  const view = { choices: [] as Plaque[] };
  const showChoices = (order: DecodeOrder | null, wrong: number[]) => {
    forEach(view.choices, (p) => dropObject(p.group));
    forEach(tools, (p) => (p.group.visible = !order));
    view.choices = map(order?.choices ?? [], (c, idx) => {
      const bad = includes(wrong, idx);
      const p = makePlaque(choiceText(c.sign, idx, bad, labels), style(false, bad), { choice: idx, note: "" });
      place(p, idx);
      group.add(p.group);
      return p;
    });
  };

  // Framing: the widest plaque the rack will ever show.
  const texts = [
    ...map(spec.tools, (t) => toolLine(t.kind, t.uses)),
    ...flatMap(spec.orders, (o) => (o.kind === "decode" ? map(o.choices, (c, i) => choiceText(c.sign, i, true, labels)) : [])),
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
  const bellPlaque = makePlaque(labels.bellSign, { color: palette.paper, background: palette.soga, border: palette.ink, size: text.bell }, { deliver: true, note: labels.bellNote });
  if (phone) {
    bellPlaque.group.position.copy(onRack(phone.bell));
    group.add(bellPlaque.group);
  } else {
    bellPlaque.group.position.y = 1.45;
    bell.add(frame, log, slit, bellPlaque.group);
    root.add(bell);
  }

  const ring = () =>
    void tween.to(log.rotation, { z: 0.35 }, 0.1).then(() => tween.to(log.rotation, { z: 0 }, 0.35, EASE.outBounce));

  const targets = () => [...(view.choices.length ? map(view.choices, "group") : map(tools, "group")), bellPlaque.group];

  return { setTools, showChoices, ring, targets, extent, sprites: [bellPlaque.sprite] };
}

export type Rack = ReturnType<typeof buildRack>;
