import { P, match } from "ts-pattern";
import { noteOf, targetKey } from "./notes";
import { activeOf } from "./relation";
import { homeOf } from "./rules";
import type { SessionState, Target } from "./session-types";
import { fill, houseName, testimoniesOf } from "./text";
import type {
  ControllerDependencies,
  WhenWithDeclareInput,
  WhenWithFigureInput,
  WhenWithLineInput,
  WhenWithPlotInput,
} from "./controller-types";

export function createController({
  specification,
  labels,
  state,
  reasons,
  out,
  flow,
  audit,
  actions,
  refresh,
}: ControllerDependencies) {
  const idle = () => !state.isBusy && !state.isDone;

  const select = (selected: SessionState["selected"]) => {
    state.selected = selected;
    refresh();
  };

  const deselect = () => {
    if (state.selected) select(null);
  };

  const declareFirst = () => out.toast(labels.declareFirst, "info");

  const tapFigure = (key: string) => {
    if (state.phase === "audit") return audit.judgeFigure(key);
    if (state.phase === "declare") return declareFirst();
    const home = homeOf(state.houses, key);
    const { selected } = state;
    if (selected?.figure && selected.figure !== key && home >= 0) return actions.moveTo(selected.figure, home);
    if (selected?.plot !== undefined && home >= 0 && home !== selected.plot) return actions.merge(selected.plot, home);
    if (selected?.figure === key) return deselect();
    select({ figure: key });
    const lines = testimoniesOf(labels, activeOf(specification, state.placed, state.struck), key);
    out.toast(fill(home >= 0 ? labels.pickHoused : labels.pickWaiting, { x: key, lines }), "info");
  };

  const tapPlot = (plot: number) => {
    if (state.phase === "audit") return audit.judgePlot(plot);
    if (state.phase === "declare") return declareFirst();
    const { selected } = state;
    const house = state.houses[plot];
    if (selected?.figure) return actions.moveTo(selected.figure, plot);
    if (selected?.plot === plot) return deselect();
    if (selected?.plot !== undefined)
      return house ? actions.merge(selected.plot, plot) : out.toast(labels.mergeEmpty, "info");
    if (!house) return out.toast(labels.notePlot, "info");
    select({ plot });
    out.toast(fill(labels.pickHouse, { house: houseName(labels, house) }), "info");
  };

  const note = (target: Target) => {
    const text = noteOf(specification, labels, reasons, state, target);
    if (text) out.toast(text, "info");
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (!idle()) return;
    const whenWithFigure = ({ figure }: WhenWithFigureInput) => tapFigure(figure);
    const whenWithPlot = ({ plot }: WhenWithPlotInput) => tapPlot(plot);
    const whenWithLine = ({ line }: WhenWithLineInput) =>
      state.phase === "place" && line >= 0 ? flow.strike(line) : note({ line });
    const whenWithDeclare = ({ declare }: WhenWithDeclareInput) => flow.declare(declare);
    const whenCheck = () => (state.phase === "audit" ? audit.approve() : flow.check());
    const hasRopeOrAction = ({ rope, action }: Target) => rope !== undefined || action !== undefined;
    const whenHasRopeOrAction = (otherTarget: Target) => note(otherTarget);
    match(target ?? {})
      .with({ figure: P.string }, whenWithFigure)
      .with({ plot: P.number }, whenWithPlot)
      .with({ line: P.number }, whenWithLine)
      .with({ declare: P.number }, whenWithDeclare)
      .with({ action: "check" }, whenCheck)
      .when(hasRopeOrAction, whenHasRopeOrAction)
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
    const index = state.selected?.figure ? state.gate.indexOf(state.selected.figure) : -1;
    tapFigure(state.gate[(index + 1) % state.gate.length]);
  };

  /** Keyboard: plot number n (1-based) as the destination, or the house to merge from. */
  const pickPlot = (plotNumber: number) => {
    if (!idle()) return;
    if (state.phase === "declare") return flow.declare(plotNumber);
    if (plotNumber >= 1 && plotNumber <= specification.plots) tapPlot(plotNumber - 1);
  };

  return { tap, hoverAt, deselect, pickGate, pickPlot };
}

export type Controller = ReturnType<typeof createController>;
