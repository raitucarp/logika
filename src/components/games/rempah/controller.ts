import { includes, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GameEvent } from "../engine";
import { chartDone, chartTry } from "./ledger";
import { hudItems, sameTarget, type SessionState, type Target } from "./state";
import { chartText, fill } from "./text";
import type { Flow } from "./flow";
import type { Labels, Pair, Spec } from "./types";

interface ControllerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly flow: () => Flow;
}

/**
 * Player actions: draw a lane on the chart (two harbours), tick ledger cards
 * and write harbours into V, sail to a harbour, report an order, switch
 * boards on tall screens, and the hover that explains signs.
 */
export function createController({ spec, labels, state, emit, refresh, flow }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const idle = () => !state.isBusy && !state.isDone;
  const changed = () => {
    hud();
    refresh();
  };

  /** First harbour: where the lane starts; second: where it points. The same one twice draws a circuit. */
  const chartTap = (id: string) => {
    const { from } = state;
    if (!from) {
      state.from = id;
      toast(fill(labels.chartFrom, { a: id }));
      return changed();
    }
    const pair: Pair = [from, id];
    state.from = null;
    const verdict = chartTry(spec, state.charted, pair);
    match(verdict)
      .with("added", () => {
        state.charted = [...state.charted, pair];
        toast(chartText(labels, verdict, pair), "good");
        flow().drew(pair);
        if (chartDone(spec, state.charted)) void flow().nextPhase(labels.chartDone);
      })
      .with("again", () => toast(chartText(labels, verdict, pair)))
      .with("reverse", "absent", () => void flow().penalize(chartText(labels, verdict, pair), true))
      .exhaustive();
    changed();
  };

  const toggleV = (id: string) => {
    const isOn = includes(state.vDraft, id);
    state.vDraft = isOn ? without(state.vDraft, id) : [...state.vDraft, id];
    toast(fill(isOn ? labels.vRemoved : labels.vAdded, { a: id }), isOn ? "info" : "good");
    changed();
  };

  const tapHarbour = (id: string) => {
    if (!idle()) return;
    match(state.phase)
      .with("chart", () => chartTap(id))
      .with("write", () => toggleV(id))
      .with("voyage", () => void flow().sailTo(id))
      .exhaustive();
  };

  const tapCard = (index: number) => {
    if (!idle() || state.phase !== "write") return;
    state.ticks = map(state.ticks, (isTrue, tickIndex) => (tickIndex === index ? !isTrue : isTrue));
    state.flagged = null;
    changed();
  };

  const deselect = () => {
    if (!state.from) return;
    state.from = null;
    changed();
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    match(target ?? {})
      .with({ harbour: P.string }, ({ harbour }) => tapHarbour(harbour))
      .with({ card: P.number }, ({ card }) => tapCard(card))
      .with({ report: P.number }, ({ report }) => idle() && flow().report(report))
      .with({ submit: true }, () => idle() && flow().submit())
      .with({ tab: P.number }, ({ tab }) => {
        state.tab = { phase: state.phase, sheet: tab };
        refresh();
      })
      .with({ note: P.string }, ({ note }) => toast(note))
      .otherwise(deselect);
  };

  /** Hover moves the marker; reaching a sign explains it once. */
  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    const before = state.hover?.note;
    state.hover = target;
    refresh();
    if (target?.note && target.note !== before && !state.isBusy) toast(target.note);
  };

  /** Keyboard: the n-th harbour. */
  const tapIndex = (n: number) => {
    const harbour = spec.harbours[n];
    if (harbour) tapHarbour(harbour.id);
  };

  return { tap, tapIndex, hoverAt, deselect, hud };
}

export type Controller = ReturnType<typeof createController>;
