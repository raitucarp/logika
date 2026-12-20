import type * as THREE from "three";
import { constant, forEach, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE, makeBlock } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { FRONT, onPlank, RISE, type TextSizes } from "./layout";
import type { Plan } from "./panels";
import { makePlaque, type Plaque } from "./plaque";
import { dropObject } from "./sprites";
import { choiceText, toolText, toolWords } from "./text";
import type { Rectangle } from "./shapes-types";
import type { DecodeOrder, Labels, Specification, ToolKind, ToolSpecification, Choice } from "./types";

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
export function buildRack(
  root: THREE.Group,
  specification: Specification,
  labels: Labels,
  palette: GamePalette,
  tween: Tweener,
  text: TextSizes,
  plan: Plan
) {
  const { to } = tween;
  const { paper, inkSoft, ink, nila, gold, soga } = palette;
  const { bellSign, bellNote } = labels;
  const { rackPlank: rectangle, slots } = plan;
  const base = rectangle.centerY - rectangle.height / 2;
  const plank = makeBlock(rectangle.width, rectangle.height / RISE, 0.08, { color: "#9a6a44", halftone: 0.4 }, 0.04);
  plank.rotation.y = Math.PI / 4;
  plank.position.copy(onPlank(rectangle.centerX, base, base));
  root.add(plank);
  /** A point on the plank, just in front of it. */
  const onRack = ({ centerX, centerY }: Rectangle) => onPlank(centerX, centerY, base).add(FRONT);
  const hang = (plaque: Plaque, rectangle: Rectangle) => {
    const { group } = plaque;
    group.position.copy(onRack(rectangle));
    root.add(group);
    return plaque;
  };

  const style = (isOn: boolean, isEmptyCase: boolean) => ({
    color: match(isOn)
      .when(constant(isOn), constant(paper))
      .when(constant(isEmptyCase), constant(inkSoft))
      .otherwise(constant(ink)),
    background: isOn ? nila : paper,
    border: isOn ? gold : ink,
    size: text.tool,
  });
  const toolLine = (kind: ToolKind, usesLeft: number) => toolText(kind, usesLeft, specification, labels);
  const createTool = ({ kind, uses }: ToolSpecification, index: number) =>
    hang(
      makePlaque(toolLine(kind, uses), style(false, false), { tool: kind, note: toolWords(kind, labels).note }),
      slots[index]
    );
  const tools: Plaque[] = map(specification.tools, createTool);

  const setTools = (active: ToolKind, uses: Partial<Record<ToolKind, number>>) => {
    const setTool = ({ kind }: ToolSpecification, index: number) =>
      tools[index].set(toolLine(kind, uses[kind] ?? 0), style(kind === active, (uses[kind] ?? 0) <= 0));
    return forEach(specification.tools, setTool);
  };

  // Readings of an old mat (decode orders) replace the tools while shown.
  const view: ViewState = { choices: [] };
  const showChoices = (order: DecodeOrder | null, wrong: number[]) => {
    const dropObjectForShowChoices = ({ group }: Plaque) => dropObject(group);
    forEach(view.choices, dropObjectForShowChoices);
    const setGroupVisible = ({ group }: Plaque) => (group.visible = !order);
    forEach(tools, setGroupVisible);
    const hangChoicePlaque = ({ sign }: Choice, index: number) => {
      const isBad = includes(wrong, index);
      return hang(
        makePlaque(choiceText(sign, index, isBad, labels), style(false, isBad), { choice: index, note: "" }),
        slots[index]
      );
    };
    view.choices = map(order?.choices ?? [], hangChoicePlaque);
  };

  const bell = hang(
    makePlaque(
      bellSign,
      { color: paper, background: soga, border: ink, size: text.bell },
      { deliver: true, note: bellNote }
    ),
    plan.bell
  );

  /** The deliver plaque jolts when the mat is handed in. */
  const ring = () => {
    const settleBell = () => to(bell.group.scale, { x: 1, y: 1 }, 0.35, EASE.outBounce);
    return void to(bell.group.scale, { x: 1.12, y: 1.12 }, 0.1).then(settleBell);
  };

  const targets = () => [...(view.choices.length ? map(view.choices, "group") : map(tools, "group")), bell.group];

  return { setTools, showChoices, ring, targets };
}

export type Rack = ReturnType<typeof buildRack>;
