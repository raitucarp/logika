import type * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { EASE, makeBlock } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { FRONT, onPlank, RISE, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { makePlaque, type Plaque } from "./plaque";
import { dropObject } from "./sprites";
import { choiceText, toolText, toolWords } from "./text";
import type { Rect } from "./shapes";
import type { DecodeOrder, Labels, Spec, ToolKind } from "./types";

/**
 * The tool rack: a wooden plank standing on the yard with one plaque per tool
 * (with its uses left) and, last, the plaque that delivers the mat. While an
 * old mat is being read, the rack shows the possible readings instead of the
 * tools. Where the plank stands and where each plaque hangs comes from the
 * plan (beside the loom on wide screens, below it on tall ones).
 */
export function buildRack(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette, tween: Tweener, text: TextSizes, plan: Plan) {
  const { rackPlank: r } = plan;
  const base = r.cy - r.h / 2;
  const plank = makeBlock(r.w, r.h / RISE, 0.08, { color: "#9a6a44", halftone: 0.4 }, 0.04);
  plank.rotation.y = Math.PI / 4;
  plank.position.copy(onPlank(r.cx, base, base));
  root.add(plank);
  /** A point on the plank, just in front of it. */
  const onRack = (c: Rect) => onPlank(c.cx, c.cy, base).add(FRONT);
  const hang = (p: Plaque, c: Rect) => {
    p.group.position.copy(onRack(c));
    root.add(p.group);
    return p;
  };

  const style = (on: boolean, empty: boolean) => ({
    color: on ? palette.paper : empty ? palette.inkSoft : palette.ink,
    background: on ? palette.nila : palette.paper,
    border: on ? palette.gold : palette.ink,
    size: text.tool,
  });
  const toolLine = (kind: ToolKind, n: number) => toolText(kind, n, spec, labels);
  const tools: Plaque[] = map(spec.tools, (t, idx) =>
    hang(makePlaque(toolLine(t.kind, t.uses), style(false, false), { tool: t.kind, note: toolWords(t.kind, labels).note }), plan.slots[idx])
  );

  const setTools = (active: ToolKind, uses: Partial<Record<ToolKind, number>>) =>
    forEach(spec.tools, (t, idx) => tools[idx].set(toolLine(t.kind, uses[t.kind] ?? 0), style(t.kind === active, (uses[t.kind] ?? 0) <= 0)));

  // Readings of an old mat (decode orders) replace the tools while shown.
  const view = { choices: [] as Plaque[] };
  const showChoices = (order: DecodeOrder | null, wrong: number[]) => {
    forEach(view.choices, (p) => dropObject(p.group));
    forEach(tools, (p) => (p.group.visible = !order));
    view.choices = map(order?.choices ?? [], (c, idx) => {
      const bad = includes(wrong, idx);
      return hang(makePlaque(choiceText(c.sign, idx, bad, labels), style(false, bad), { choice: idx, note: "" }), plan.slots[idx]);
    });
  };

  const bell = hang(
    makePlaque(labels.bellSign, { color: palette.paper, background: palette.soga, border: palette.ink, size: text.bell }, { deliver: true, note: labels.bellNote }),
    plan.bell
  );

  /** The deliver plaque jolts when the mat is handed in. */
  const ring = () =>
    void tween.to(bell.group.scale, { x: 1.12, y: 1.12 }, 0.1).then(() => tween.to(bell.group.scale, { x: 1, y: 1 }, 0.35, EASE.outBounce));

  const targets = () => [...(view.choices.length ? map(view.choices, "group") : map(tools, "group")), bell.group];

  return { setTools, showChoices, ring, targets };
}

export type Rack = ReturnType<typeof buildRack>;
