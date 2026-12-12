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
  spec: Spec;
  labels: Labels;
  state: SessionState;
  scene: Scene;
  tween: Tweener;
  flow: () => Flow;
}

export interface PickData {
  tool?: ToolKind;
  choice?: number;
  deliver?: boolean;
  note?: string;
}

export function createController({ spec, labels, state, scene, tween, flow }: ControllerDeps) {
  const n = spec.members.length;
  const { refresh } = createView(spec, state, scene);
  const weaving = () => orderOf(spec, state).kind === "weave";

  /** Toast an explanation once each time the pointer moves onto something new. */
  const explainOnce = (key: string, text: string | undefined) => {
    if (key === state.hoverKey) return;
    state.hoverKey = key;
    if (text && !state.busy && !state.done) flow().toast(text, "info");
  };

  const hoverCell = (c: Cell | null) => {
    explainOnce(c ? cellKey(c) : "", c ? state.why.get(cellKey(c)) : undefined);
    if (sameCell(c, state.hover) && !state.preview) return;
    Object.assign(state, { hover: c, preview: null });
    refresh();
  };

  const hoverThing = (data: PickData) => {
    const order = orderOf(spec, state);
    const text = match(data)
      .when((x) => x.choice !== undefined, (x) => (order.kind === "decode" ? order.choices[x.choice ?? 0]?.tex : undefined))
      .when((x) => !!x.note, (x) => x.note)
      .otherwise(() => undefined);
    const key = `${data.tool ?? ""}|${data.choice ?? ""}|${data.note ?? ""}`;
    const same = key === state.hoverKey && !state.hover;
    explainOnce(key, text && data.choice !== undefined ? `$${text}$` : text);
    if (same) return;
    Object.assign(state, { hover: null, preview: data.tool && weaving() ? data.tool : null });
    refresh();
  };

  const selectTool = (kind: ToolKind) => {
    if (state.done || state.busy || !weaving()) return;
    if ((state.uses[kind] ?? 0) <= 0) return flow().toast(fill(labels.noUses, { name: toolWords(kind, labels).name }), "info");
    state.tool = state.tool === kind ? "dot" : kind;
    flow().toast(toolWords(state.tool, labels).note, "info");
    refresh();
    flow().hud();
  };

  const glide = ([i, j]: Cell) => {
    const s = scene.loom.shuttle;
    void tween.to(s.position, { x: j, z: i }, 0.22, EASE.outCubic);
  };

  const dot = (c: Cell) => {
    const key = cellKey(c);
    if (state.dyed.has(key)) {
      state.dyed.delete(key);
      return flow().toast(fill(labels.unpicked, { pair: pairTex(spec, c) }), "info");
    }
    if ((state.uses.dot ?? 0) <= 0) return flow().toast(labels.noDye, "bad");
    state.uses = { ...state.uses, dot: (state.uses.dot ?? 0) - 1 };
    state.dyed.add(key);
    const [x, y] = map(c, (i) => spec.tex?.[i] ?? spec.members[i]);
    if (!state.hinted) flow().toast(fill(labels.firstDot, { pair: pairTex(spec, c), x, y, name: orderOf(spec, state).name }), "info");
    state.hinted = true;
  };

  const stamp = (kind: ToolKind, c: Cell) => {
    const cells = toolCells(kind, n, c);
    forEach(cells, (x) => {
      state.dyed.add(cellKey(x));
      state.why.delete(cellKey(x));
      scene.mat.unmark(cellKey(x));
    });
    state.uses = { ...state.uses, [kind]: (state.uses[kind] ?? 0) - 1 };
    Object.assign(state, { tool: "dot", preview: null });
    flow().toast(fill(labels.stamped, { name: toolWords(kind, labels).name, count: cells.length }), "info");
  };

  /** Use the active tool on a crossing. */
  const applyAt = (c: Cell) => {
    if (state.done || state.busy) return;
    if (!weaving()) return flow().toast(labels.locked, "info");
    scene.mat.unmark(cellKey(c));
    state.why.delete(cellKey(c));
    if (state.tool === "dot") dot(c);
    else stamp(state.tool, c);
    glide(c);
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
