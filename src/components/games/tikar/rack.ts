import type * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makeBlock } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { FRONT, onPlank, RISE, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { makePlaque, type Plaque } from "./plaque";
import { dropObject } from "./sprites";
import { choiceText, toolText, toolWords } from "./text";
import type { Rect } from "./shapes";
import type { DecodeOrder, Labels, Spec, ToolKind } from "./types";

interface ViewState {
  choices: Plaque[];
}

/**
 * The tool rack: a wooden plank standing on the yard with one plaque per tool
 * (with its uses left) and, last, the plaque that delivers the mat. While an
 * old mat is being read, the rack shows the possible readings instead of the
 * tools. Where the plank stands and where each plaque hangs comes from the
 * plan (beside the loom on wide screens, below it on tall ones).
 */
export function buildRack(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette, tween: Tweener, text: TextSizes, plan: Plan) {
  const { to } = tween;
  const { paper, inkSoft, ink, nila, gold, soga } = palette;
  const { bellSign, bellNote } = labels;
  const { rackPlank: r, slots } = plan;
  const base = r.cy - r.h / 2;
  const plank = makeBlock(r.w, r.h / RISE, 0.08, { color: "#9a6a44", halftone: 0.4 }, 0.04);
  plank.rotation.y = Math.PI / 4;
  plank.position.copy(onPlank(r.cx, base, base));
  root.add(plank);
  /** A point on the plank, just in front of it. */
  const onRack = ({ cx, cy }: Rect) => onPlank(cx, cy, base).add(FRONT);
  const hang = (plaque: Plaque, rect: Rect) => {
    const { group } = plaque;
    group.position.copy(onRack(rect));
    root.add(group);
    return plaque;
  };

  const style = (isOn: boolean, isEmptyCase: boolean) => ({
    color: match(isOn)
      .when(() => isOn, () => paper)
      .when(() => isEmptyCase, () => inkSoft)
      .otherwise(() => ink),
    background: isOn ? nila : paper,
    border: isOn ? gold : ink,
    size: text.tool,
  });
  const toolLine = (kind: ToolKind, n: number) => toolText(kind, n, spec, labels);
  const tools: Plaque[] = map(spec.tools, ({ kind, uses }, index) =>
    hang(makePlaque(toolLine(kind, uses), style(false, false), { tool: kind, note: toolWords(kind, labels).note }), slots[index])
  );

  const setTools = (active: ToolKind, uses: Partial<Record<ToolKind, number>>) =>
    forEach(spec.tools, ({ kind }, index) => tools[index].set(toolLine(kind, uses[kind] ?? 0), style(kind === active, (uses[kind] ?? 0) <= 0)));

  // Readings of an old mat (decode orders) replace the tools while shown.
  const view: ViewState = { choices: [] };
  const showChoices = (order: DecodeOrder | null, wrong: number[]) => {
    forEach(view.choices, ({ group }) => dropObject(group));
    forEach(tools, ({ group }) => (group.visible = !order));
    view.choices = map(order?.choices ?? [], ({ sign }, index) => {
      const isBad = includes(wrong, index);
      return hang(makePlaque(choiceText(sign, index, isBad, labels), style(false, isBad), { choice: index, note: "" }), slots[index]);
    });
  };

  const bell = hang(
    makePlaque(bellSign, { color: paper, background: soga, border: ink, size: text.bell }, { deliver: true, note: bellNote }),
    plan.bell
  );

  /** The deliver plaque jolts when the mat is handed in. */
  const ring = () =>
    void to(bell.group.scale, { x: 1.12, y: 1.12 }, 0.1).then(() => to(bell.group.scale, { x: 1, y: 1 }, 0.35, EASE.outBounce));

  const targets = () => [...(view.choices.length ? map(view.choices, "group") : map(tools, "group")), bell.group];

  return { setTools, showChoices, ring, targets };
}

export type Rack = ReturnType<typeof buildRack>;
