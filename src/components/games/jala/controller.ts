import { clamp, includes, some } from "lodash-es";
import { match } from "ts-pattern";
import { cellKey, inBounds, sameCell, typedCell, type Cell } from "./rules";
import { fill, lineText, pairText, TEX } from "./notation";
import type { Outcomes } from "./outcome";
import type { SessionState } from "./state";
import type { Scene } from "./scene";
import type { Labels, Spec } from "./types";

/** Player intents: hover, aim, cast, type coordinates, switch nets, size the hold. */

interface ControllerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: Scene;
  readonly out: Outcomes;
  readonly cast: () => Promise<void>;
}

export function createController({ spec, labels, state, scene, out, cast }: ControllerDeps) {
  const k = spec.axes.length;
  const origin: Cell = spec.axes.map(() => 0);

  const refresh = () => {
    scene.cursor.sync(state);
    const focus = state.hover ?? state.aim;
    scene.marks.focus(focus);
    const isSweepFlat = state.isSweep && k === 2;
    scene.ropes.highlight(focus?.[0] ?? null, isSweepFlat ? null : (focus?.[1] ?? null), state.isSweep || !focus ? null : (focus[2] ?? 0));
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
    if (why) out.toast(why, "info");
    else if (!state.isHinted) out.toast(fill(labels.aimFirst, { pair: pairText(TEX, spec, cell) }), "info");
    state.isHinted = true;
    refresh();
  };

  const moveAim = (d: number, delta: number) => {
    const from = state.aim ?? origin;
    const next = from.map((v, index) => (index === d ? clamp(v + delta, 0, spec.axes[index].length - 1) : v));
    if (inBounds(spec, next) && !sameCell(next, state.aim)) aimAt(next);
  };

  const clearAim = () => {
    Object.assign(state, { aim: null, typed: [] });
    refresh();
  };

  const toggleSweep = () =>
    match({ isHas: !!spec.sweeps, left: state.sweeps, isOn: state.isSweep, isBusy: state.isBusy })
      .with({ isHas: false }, { isBusy: true }, () => undefined)
      .with({ isOn: false, left: 0 }, () => out.toast(labels.noSweeps, "info"))
      .otherwise(() => {
        state.isSweep = !state.isSweep;
        const line = lineText(TEX, spec, state.aim ?? state.hover ?? origin);
        out.toast(state.isSweep ? fill(labels.toolOn, { line }) : labels.toolOff, "info");
        refresh();
      });

  const adjustHold = (delta: number) => {
    if (!spec.hold) return;
    if (state.isHoldLocked) return out.toast(labels.holdFixed, "info");
    state.hold = clamp(state.hold + delta, 0, spec.hold.max);
    scene.shore.dock.setHold(state.hold, false);
    out.toast(fill(labels.holdSet, { n: state.hold }), "info");
    out.hud();
  };

  /** Keyboard coordinates: the first key is the first coordinate (a post), the second a span, then a depth. */
  const typeKey = (key: string) => {
    if (!some(spec.axes, (axis) => includes(axis, key))) return false;
    const d = state.typed.length;
    match(includes(spec.axes[d], key))
      .with(true, () => {
        state.typed = [...state.typed, key];
        if (state.typed.length === k) aimAt(typedCell(spec, state.typed));
        else refresh();
      })
      .with(false, () => out.toast(fill(labels.notInAxis, { v: key, name: spec.names[d], d: d + 1 }), "bad"))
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
