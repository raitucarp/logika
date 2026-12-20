import { clamp, constant, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE } from "../engine";
import { cellKey, sameCell, toolCells } from "./rules";
import { orderOf } from "./state";
import { fill, pairTex, toolWords } from "./text";
import { createView } from "./view";
import type { Cell, ToolKind } from "./types";
import type { ControllerDependencies } from "./controller-types";

export interface PickData {
  readonly tool?: ToolKind;
  readonly choice?: number;
  readonly deliver?: boolean;
  readonly note?: string;
}

const hasChoice = ({ choice }: PickData) => choice !== undefined;
const hasNote = ({ note }: PickData) => !!note;
const whenHasNote = ({ note }: PickData) => note;

export function createController({ specification, labels, state, scene, tween, flow }: ControllerDependencies) {
  const length = specification.members.length;
  const { refresh } = createView(specification, state, scene);
  const weaving = () => orderOf(specification, state).kind === "weave";

  /** Toast an explanation once each time the pointer moves onto something new. */
  const explainOnce = (key: string, text: string | undefined) => {
    if (key === state.hoverKey) return;
    state.hoverKey = key;
    if (text && !state.isBusy && !state.isDone) flow().toast(text, "info");
  };

  const hoverCell = (cell: Cell | null) => {
    explainOnce(cell ? cellKey(cell) : "", cell ? state.why.get(cellKey(cell)) : undefined);
    if (sameCell(cell, state.hover) && !state.preview) return;
    Object.assign(state, { hover: cell, preview: null });
    refresh();
  };

  const hoverThing = (data: PickData) => {
    const order = orderOf(specification, state);
    const whenHasChoice = ({ choice }: PickData) =>
      order.kind === "decode" ? order.choices[choice ?? 0]?.tex : undefined;
    const text = match(data).when(hasChoice, whenHasChoice).when(hasNote, whenHasNote).otherwise(constant(undefined));
    const key = `${data.tool ?? ""}|${data.choice ?? ""}|${data.note ?? ""}`;
    const isSame = key === state.hoverKey && !state.hover;
    explainOnce(key, text && data.choice !== undefined ? `$${text}$` : text);
    if (isSame) return;
    Object.assign(state, { hover: null, preview: data.tool && weaving() ? data.tool : null });
    refresh();
  };

  const selectTool = (kind: ToolKind) => {
    if (state.isDone || state.isBusy || !weaving()) return;
    if ((state.uses[kind] ?? 0) <= 0)
      return flow().toast(fill(labels.noUses, { name: toolWords(kind, labels).name }), "info");
    state.tool = state.tool === kind ? "dot" : kind;
    flow().toast(toolWords(state.tool, labels).note, "info");
    refresh();
    flow().hud();
  };

  const glide = ([index, innerIndex]: Cell) => {
    const { shuttle } = scene.loom;
    void tween.to(shuttle.position, { x: innerIndex, z: index }, 0.22, EASE.outCubic);
  };

  const dot = (cell: Cell) => {
    const key = cellKey(cell);
    if (state.dyed.has(key)) {
      state.dyed.delete(key);
      return flow().toast(fill(labels.unpicked, { pair: pairTex(specification, cell) }), "info");
    }
    if ((state.uses.dot ?? 0) <= 0) return flow().toast(labels.noDye, "bad");
    state.uses = { ...state.uses, dot: (state.uses.dot ?? 0) - 1 };
    state.dyed.add(key);
    const readMemberName = (index: number) => specification.tex?.[index] ?? specification.members[index];
    const [x, y] = map(cell, readMemberName);
    if (!state.isHinted)
      flow().toast(
        fill(labels.firstDot, { pair: pairTex(specification, cell), x, y, name: orderOf(specification, state).name }),
        "info"
      );
    state.isHinted = true;
  };

  const stamp = (kind: ToolKind, cell: Cell) => {
    const cells = toolCells(kind, length, cell);
    const dyeCell = (otherCell: Cell) => {
      state.dyed.add(cellKey(otherCell));
      state.why.delete(cellKey(otherCell));
      scene.material.unmark(cellKey(otherCell));
    };
    forEach(cells, dyeCell);
    state.uses = { ...state.uses, [kind]: (state.uses[kind] ?? 0) - 1 };
    Object.assign(state, { tool: "dot", preview: null });
    flow().toast(fill(labels.stamped, { name: toolWords(kind, labels).name, count: cells.length }), "info");
  };

  /** Use the active tool on a crossing. */
  const applyAt = (cell: Cell) => {
    if (state.isDone || state.isBusy) return;
    if (!weaving()) return flow().toast(labels.locked, "info");
    scene.material.unmark(cellKey(cell));
    state.why.delete(cellKey(cell));
    if (state.tool === "dot") dot(cell);
    else stamp(state.tool, cell);
    glide(cell);
    refresh();
    flow().hud();
    flow().checkStuck();
  };

  const moveCursor = (di: number, columnStep: number) => {
    const [index, innerIndex] = state.cursor ?? state.hover ?? [0, 0];
    state.cursor = state.cursor
      ? [clamp(index + di, 0, length - 1), clamp(innerIndex + columnStep, 0, length - 1)]
      : [index, innerIndex];
    state.hover = null;
    refresh();
  };

  const applyCursor = () => {
    if (!state.cursor) return moveCursor(0, 0);
    applyAt(state.cursor);
  };

  const dropTool = () => {
    Object.assign(state, { tool: "dot", preview: null, cursor: null });
    refresh();
    flow().hud();
  };

  return { refresh, hoverCell, hoverThing, selectTool, applyAt, moveCursor, applyCursor, dropTool };
}

export type Controller = ReturnType<typeof createController>;
