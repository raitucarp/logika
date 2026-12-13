import { includes, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GameEvent } from "../engine";
import { chartDone, chartTry } from "./ledger";
import { hudItems, sameTarget, type SessionState, type Target } from "./state";
import { chartText, fill } from "./text";
import type { Flow } from "./flow";
import type { Labels, Pair, Spec } from "./types";

interface ControllerDeps {
  spec: Spec;
  labels: Labels;
  state: SessionState;
  emit: (e: GameEvent) => void;
  refresh: () => void;
  flow: () => Flow;
}

/**
 * Player actions: draw a lane on the chart (two harbours), tick ledger cards
 * and write harbours into V, sail to a harbour, report an order, switch
 * boards on tall screens, and the hover that explains signs.
 */
export function createController({ spec, labels, state, emit, refresh, flow }: ControllerDeps) {
  const toast = (text: string, tone: "good" | "bad" | "info" = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const idle = () => !state.busy && !state.done;
  const changed = () => {
    hud();
    refresh();
  };

  /** First harbour: where the lane starts; second: where it points. The same one twice draws a circuit. */
  const chartTap = (id: string) => {
    const from = state.from;
    if (!from) {
      state.from = id;
      toast(fill(labels.chartFrom, { a: id }));
      return changed();
    }
    const p: Pair = [from, id];
    state.from = null;
    const verdict = chartTry(spec, state.charted, p);
    match(verdict)
      .with("added", () => {
        state.charted = [...state.charted, p];
        toast(chartText(labels, verdict, p), "good");
        flow().drew(p);
        if (chartDone(spec, state.charted)) void flow().nextPhase(labels.chartDone);
      })
      .with("again", () => toast(chartText(labels, verdict, p)))
      .with("reverse", "absent", () => void flow().penalize(chartText(labels, verdict, p), true))
      .exhaustive();
    changed();
  };

  const toggleV = (id: string) => {
    const on = includes(state.vDraft, id);
    state.vDraft = on ? without(state.vDraft, id) : [...state.vDraft, id];
    toast(fill(on ? labels.vRemoved : labels.vAdded, { a: id }), on ? "info" : "good");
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

  const tapCard = (i: number) => {
    if (!idle() || state.phase !== "write") return;
    state.ticks = map(state.ticks, (t, j) => (j === i ? !t : t));
    state.flagged = null;
    changed();
  };

  const deselect = () => {
    if (!state.from) return;
    state.from = null;
    changed();
  };

  /** One click (or key) on whatever is under it. */
  const tap = (t: Target | null) => {
    if (state.done) return;
    match(t ?? {})
      .with({ harbour: P.string }, ({ harbour }) => tapHarbour(harbour))
      .with({ card: P.number }, ({ card }) => tapCard(card))
      .with({ report: P.number }, ({ report }) => idle() && flow().report(report))
      .with({ submit: true }, () => idle() && flow().submit())
      .with({ tab: P.union("ledger", "orders") }, ({ tab }) => {
        state.tab = { phase: state.phase, board: tab };
        refresh();
      })
      .with({ note: P.string }, ({ note }) => toast(note))
      .otherwise(deselect);
  };

  /** Hover moves the marker; reaching a sign explains it once. */
  const hoverAt = (t: Target | null) => {
    if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
    const before = state.hover?.note;
    state.hover = t;
    refresh();
    if (t?.note && t.note !== before && !state.busy) toast(t.note);
  };

  /** Keyboard: the n-th harbour. */
  const tapIndex = (n: number) => {
    const h = spec.harbours[n];
    if (h) tapHarbour(h.id);
  };

  return { tap, tapIndex, hoverAt, deselect, hud };
}

export type Controller = ReturnType<typeof createController>;
