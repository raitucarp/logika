import { clamp, constant, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import { cellKey, inBounds, sameCell, typedCell, type Cell } from "./rules";
import { fill, lineText, pairText, TEX } from "./notation";
import type { Outcomes } from "./outcome";
import type { SessionState } from "./state";
import type { Scene } from "./scene";
import type { Labels, Specification } from "./types";

/** Player intents: hover, aim, cast, type coordinates, switch nets, size the hold. */

interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: Scene;
  readonly out: Outcomes;
  readonly cast: () => Promise<void>;
}

export function createController({ specification, labels, state, scene, out, cast }: ControllerDependencies) {
  const length = specification.axes.length;
  const origin: Cell = specification.axes.map(constant(0));

  const refresh = () => {
    scene.cursor.synchronize(state);
    const focus = state.hover ?? state.aim;
    scene.marks.focus(focus);
    const isSweepFlat = state.isSweep && length === 2;
    scene.ropes.highlight(
      focus?.[0] ?? null,
      isSweepFlat ? null : (focus?.[1] ?? null),
      state.isSweep || !focus ? null : (focus[2] ?? 0)
    );
    scene.axes.highlight(focus?.[0] ?? null, isSweepFlat ? null : (focus?.[1] ?? null));
    scene.shore.dock.setTool(state.isSweep, state.sweeps);
    out.hud();
  };

  /** Toast an explanation once each time the pointer moves onto something new. */
  const explainOnce = (key: string, text: string | undefined) => {
    if (key === state.hoverKey) return;
    state.hoverKey = key;
    if (text && !state.isBusy) out.toast(text, "info");
  };

  const hover = (cell: Cell | null) => {
    explainOnce(cell ? cellKey(cell) : "", cell ? state.why.get(cellKey(cell)) : undefined);
    if (sameCell(cell, state.hover) || (!cell && !state.hover)) return;
    state.hover = cell;
    refresh();
  };

  const hoverNote = (note: string) => {
    explainOnce(`note:${note}`, note);
    if (!state.hover) return;
    state.hover = null;
    refresh();
  };

  const aimAt = (cell: Cell) => {
    if (state.isDone) return;
    state.typed = [];
    if (sameCell(cell, state.aim)) {
      void cast();
      return;
    }
    state.aim = cell;
    const why = state.why.get(cellKey(cell));
    const explainAim = () => {
      if (why) {
        out.toast(why, "info");
        return;
      }
      if (!state.isHinted) out.toast(fill(labels.aimFirst, { pair: pairText(TEX, specification, cell) }), "info");
    };
    explainAim();
    state.isHinted = true;
    refresh();
  };

  const moveAim = (axisIndex: number, delta: number) => {
    const from = state.aim ?? origin;
    const shiftCoordinate = (coordinate: number, index: number) =>
      index === axisIndex ? clamp(coordinate + delta, 0, specification.axes[index].length - 1) : coordinate;
    const next = from.map(shiftCoordinate);
    if (inBounds(specification, next) && !sameCell(next, state.aim)) aimAt(next);
  };

  const clearAim = () => {
    Object.assign(state, { aim: null, typed: [] });
    refresh();
  };

  const toggleSweep = () => {
    const whenNotOnAndLeftZero = () => out.toast(labels.noSweeps, "info");
    const otherwiseToggleTool = () => {
      state.isSweep = !state.isSweep;
      const line = lineText(TEX, specification, state.aim ?? state.hover ?? origin);
      out.toast(state.isSweep ? fill(labels.toolOn, { line }) : labels.toolOff, "info");
      refresh();
    };
    return match({ isHas: !!specification.sweeps, left: state.sweeps, isOn: state.isSweep, isBusy: state.isBusy })
      .with({ isHas: false }, { isBusy: true }, constant(undefined))
      .with({ isOn: false, left: 0 }, whenNotOnAndLeftZero)
      .otherwise(otherwiseToggleTool);
  };

  const adjustHold = (delta: number) => {
    if (!specification.hold) return;
    if (state.isHoldLocked) return out.toast(labels.holdFixed, "info");
    state.hold = clamp(state.hold + delta, 0, specification.hold.max);
    scene.shore.dock.setHold(state.hold, false);
    out.toast(fill(labels.holdSet, { n: state.hold }), "info");
    out.hud();
  };

  /** Keyboard coordinates: the first key is the first coordinate (a post), the second a span, then a depth. */
  const typeKey = (key: string) => {
    const isInAxis = (axis: string[]) => includes(axis, key);
    if (!some(specification.axes, isInAxis)) return false;
    const otherLength = state.typed.length;
    const whenKeyInAxis = () => {
      state.typed = [...state.typed, key];
      if (state.typed.length === length) aimAt(typedCell(specification, state.typed));
      else refresh();
    };
    const whenKeyOutsideAxis = () =>
      out.toast(fill(labels.notInAxis, { v: key, name: specification.names[otherLength], d: otherLength + 1 }), "bad");
    match(includes(specification.axes[otherLength], key))
      .with(true, whenKeyInAxis)
      .with(false, whenKeyOutsideAxis)
      .exhaustive();
    return true;
  };

  const holdLocked = () => {
    scene.shore.dock.setHold(state.hold, true);
    out.toast(fill(labels.holdLocked, { n: state.hold }), "info");
  };

  /** Taps (no hover on touch screens) explain a board line directly. */
  const explain = (note: string) => out.toast(note, "info");

  return { refresh, hover, hoverNote, explain, aimAt, moveAim, clearAim, toggleSweep, adjustHold, typeKey, holdLocked };
}

export type Controller = ReturnType<typeof createController>;
