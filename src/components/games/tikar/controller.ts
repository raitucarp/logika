import { clamp, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import { EASE } from "../engine";
import type { Tweener } from "../engine";
import { cellKey, sameCell, toolCells } from "./rules";
import { orderOf, type SessionState } from "./state";
import { fill, pairTex, toolWords } from "./text";
import { createView } from "./view";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import type { Cell, Labels, Spec, ToolKind } from "./types";

/** Player intents: hover, pick a tool, dye or unpick a crossing, move the keyboard cursor. */

interface ControllerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: Scene;
  readonly tween: Tweener;
  readonly flow: () => Flow;
}

export interface PickData {
  readonly tool?: ToolKind;
  readonly choice?: number;
  readonly deliver?: boolean;
  readonly note?: string;
}

export function createController({ spec, labels, state, scene, tween, flow }: ControllerDeps) {
  const n = spec.members.length;
  const { refresh } = createView(spec, state, scene);
  const weaving = () => orderOf(spec, state).kind === "weave";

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
    const order = orderOf(spec, state);
    const text = match(data)
      .when(({ choice }) => choice !== undefined, ({ choice }) => (order.kind === "decode" ? order.choices[choice ?? 0]?.tex : undefined))
      .when(({ note }) => !!note, ({ note }) => note)
      .otherwise(() => undefined);
    const key = `${data.tool ?? ""}|${data.choice ?? ""}|${data.note ?? ""}`;
    const isSame = key === state.hoverKey && !state.hover;
    explainOnce(key, text && data.choice !== undefined ? `$${text}$` : text);
    if (isSame) return;
    Object.assign(state, { hover: null, preview: data.tool && weaving() ? data.tool : null });
    refresh();
  };

  const selectTool = (kind: ToolKind) => {
    if (state.isDone || state.isBusy || !weaving()) return;
    if ((state.uses[kind] ?? 0) <= 0) return flow().toast(fill(labels.noUses, { name: toolWords(kind, labels).name }), "info");
    state.tool = state.tool === kind ? "dot" : kind;
    flow().toast(toolWords(state.tool, labels).note, "info");
    refresh();
    flow().hud();
  };

  const glide = ([i, j]: Cell) => {
    const { shuttle } = scene.loom;
    void tween.to(shuttle.position, { x: j, z: i }, 0.22, EASE.outCubic);
  };

  const dot = (cell: Cell) => {
    const key = cellKey(cell);
    if (state.dyed.has(key)) {
      state.dyed.delete(key);
      return flow().toast(fill(labels.unpicked, { pair: pairTex(spec, cell) }), "info");
    }
    if ((state.uses.dot ?? 0) <= 0) return flow().toast(labels.noDye, "bad");
    state.uses = { ...state.uses, dot: (state.uses.dot ?? 0) - 1 };
    state.dyed.add(key);
    const [x, y] = map(cell, (index) => spec.tex?.[index] ?? spec.members[index]);
    if (!state.isHinted) flow().toast(fill(labels.firstDot, { pair: pairTex(spec, cell), x, y, name: orderOf(spec, state).name }), "info");
    state.isHinted = true;
  };

  const stamp = (kind: ToolKind, cell: Cell) => {
    const cells = toolCells(kind, n, cell);
    forEach(cells, (otherCell) => {
      state.dyed.add(cellKey(otherCell));
      state.why.delete(cellKey(otherCell));
      scene.mat.unmark(cellKey(otherCell));
    });
    state.uses = { ...state.uses, [kind]: (state.uses[kind] ?? 0) - 1 };
    Object.assign(state, { tool: "dot", preview: null });
    flow().toast(fill(labels.stamped, { name: toolWords(kind, labels).name, count: cells.length }), "info");
  };

  /** Use the active tool on a crossing. */
  const applyAt = (cell: Cell) => {
    if (state.isDone || state.isBusy) return;
    if (!weaving()) return flow().toast(labels.locked, "info");
    scene.mat.unmark(cellKey(cell));
    state.why.delete(cellKey(cell));
    if (state.tool === "dot") dot(cell);
    else stamp(state.tool, cell);
    glide(cell);
    refresh();
    flow().hud();
    flow().checkStuck();
  };

  const moveCursor = (di: number, dj: number) => {
    const [i, j] = state.cursor ?? state.hover ?? [0, 0];
    state.cursor = state.cursor ? [clamp(i + di, 0, n - 1), clamp(j + dj, 0, n - 1)] : [i, j];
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
