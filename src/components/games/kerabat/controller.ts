import { P, match } from "ts-pattern";
import type { Actions } from "./actions";
import type { Audit } from "./audit";
import type { Flow } from "./flow";
import { noteOf, targetKey } from "./notes";
import type { Outcome } from "./outcome";
import { activeOf } from "./relation";
import { homeOf } from "./rules";
import type { SessionState, Target } from "./state";
import { fill, houseName, testimoniesOf, type Reasons } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Player intents. Click a villager to take them in hand, then a house (or
 * one of its people) to move them in, or an empty plot to build a new
 * house for them. Click a house, then another house, to merge the two
 * families. Click a testimony to strike it as a lie, the elder to call the
 * council (or to stamp a proposal as valid), a numbered roof bundle to
 * order roofs. Hovering explains what is under the pointer.
 */

interface ControllerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly reasons: Reasons;
  readonly out: Outcome;
  readonly flow: Flow;
  readonly audit: Audit;
  readonly actions: Actions;
  readonly refresh: () => void;
}

export function createController({ spec, labels, state, reasons, out, flow, audit, actions, refresh }: ControllerDeps) {
  const idle = () => !state.isBusy && !state.isDone;

  const select = (sel: SessionState["sel"]) => {
    state.sel = sel;
    refresh();
  };

  const deselect = () => {
    if (state.sel) select(null);
  };

  const declareFirst = () => out.toast(labels.declareFirst, "info");

  const tapFig = (key: string) => {
    if (state.phase === "audit") return audit.judgeFig(key);
    if (state.phase === "declare") return declareFirst();
    const home = homeOf(state.houses, key);
    const { sel } = state;
    if (sel?.fig && sel.fig !== key && home >= 0) return actions.moveTo(sel.fig, home);
    if (sel?.plot !== undefined && home >= 0 && home !== sel.plot) return actions.merge(sel.plot, home);
    if (sel?.fig === key) return deselect();
    select({ fig: key });
    const lines = testimoniesOf(labels, activeOf(spec, state.placed, state.struck), key);
    out.toast(fill(home >= 0 ? labels.pickHoused : labels.pickWaiting, { x: key, lines }), "info");
  };

  const tapPlot = (plot: number) => {
    if (state.phase === "audit") return audit.judgePlot(plot);
    if (state.phase === "declare") return declareFirst();
    const { sel } = state;
    const house = state.houses[plot];
    if (sel?.fig) return actions.moveTo(sel.fig, plot);
    if (sel?.plot === plot) return deselect();
    if (sel?.plot !== undefined) return house ? actions.merge(sel.plot, plot) : out.toast(labels.mergeEmpty, "info");
    if (!house) return out.toast(labels.notePlot, "info");
    select({ plot });
    out.toast(fill(labels.pickHouse, { house: houseName(labels, house) }), "info");
  };

  const note = (target: Target) => {
    const text = noteOf(spec, labels, reasons, state, target);
    if (text) out.toast(text, "info");
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (!idle()) return;
    match(target ?? {})
      .with({ fig: P.string }, ({ fig }) => tapFig(fig))
      .with({ plot: P.number }, ({ plot }) => tapPlot(plot))
      .with({ line: P.number }, ({ line }) => (state.phase === "place" && line >= 0 ? flow.strike(line) : note({ line })))
      .with({ declare: P.number }, ({ declare }) => flow.declare(declare))
      .with({ action: "check" }, () => (state.phase === "audit" ? audit.approve() : flow.check()))
      .when(
        ({ rope, action }) => rope !== undefined || action !== undefined,
        (otherTarget) => note(otherTarget)
      )
      .otherwise(deselect);
  };

  /** Hover moves the marker; resting on something new explains it. */
  const hoverAt = (target: Target | null) => {
    const key = targetKey(target);
    if (key === state.hoverKey) return;
    state.hoverKey = key;
    state.hover = target;
    refresh();
    if (target && idle()) note(target);
  };

  /** Keyboard: take the next villager at the gate in hand. */
  const pickGate = () => {
    if (!idle() || state.phase !== "place" || !state.gate.length) return;
    const ix = state.sel?.fig ? state.gate.indexOf(state.sel.fig) : -1;
    tapFig(state.gate[(ix + 1) % state.gate.length]);
  };

  /** Keyboard: plot number n (1-based) as the destination, or the house to merge from. */
  const pickPlot = (n: number) => {
    if (!idle()) return;
    if (state.phase === "declare") return flow.declare(n);
    if (n >= 1 && n <= spec.plots) tapPlot(n - 1);
  };

  return { tap, hoverAt, deselect, pickGate, pickPlot };
}

export type Controller = ReturnType<typeof createController>;
