import { includes, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import { chartDone, chartTry } from "./ledger";
import { hudItems, sameTarget, type Target } from "./state";
import { chartText, fill } from "./text";
import type { Pair } from "./types";
import type { ToastTone } from "../engine/types";
import type {
  ControllerDependencies,
  WhenWithCardInput,
  WhenWithHarbourInput,
  WhenWithNoteInput,
  WhenWithReportInput,
  WhenWithTabInput,
} from "./controller-types";

/**
 * Player actions: draw a lane on the chart (two harbours), tick ledger cards
 * and write harbours into V, sail to a harbour, report an order, switch
 * boards on tall screens, and the hover that explains signs.
 */
export function createController({ specification, labels, state, emit, refresh, flow }: ControllerDependencies) {
  const toast = (text: string, tone: ToastTone = "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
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
    const verdict = chartTry(specification, state.charted, pair);
    const whenAdded = () => {
      state.charted = [...state.charted, pair];
      toast(chartText(labels, verdict, pair), "good");
      flow().drew(pair);
      if (chartDone(specification, state.charted)) void flow().nextPhase(labels.chartDone);
    };
    const whenAgain = () => toast(chartText(labels, verdict, pair));
    const whenReverseOrAbsent = () => void flow().penalize(chartText(labels, verdict, pair), true);
    match(verdict)
      .with("added", whenAdded)
      .with("again", whenAgain)
      .with("reverse", "absent", whenReverseOrAbsent)
      .exhaustive();
    changed();
  };

  const toggleVertex = (id: string) => {
    const isOn = includes(state.vertexDraft, id);
    state.vertexDraft = isOn ? without(state.vertexDraft, id) : [...state.vertexDraft, id];
    toast(fill(isOn ? labels.vertexRemoved : labels.vertexAdded, { a: id }), isOn ? "info" : "good");
    changed();
  };

  const tapHarbour = (id: string) => {
    if (!idle()) return;
    const whenChart = () => chartTap(id);
    const whenWrite = () => toggleVertex(id);
    const whenVoyage = () => void flow().sailTo(id);
    match(state.phase).with("chart", whenChart).with("write", whenWrite).with("voyage", whenVoyage).exhaustive();
  };

  const tapCard = (index: number) => {
    if (!idle() || state.phase !== "write") return;
    const toggleTappedTick = (isTrue: boolean, tickIndex: number) => (tickIndex === index ? !isTrue : isTrue);
    state.ticks = map(state.ticks, toggleTappedTick);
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
    const whenWithHarbour = ({ harbour }: WhenWithHarbourInput) => tapHarbour(harbour);
    const whenWithCard = ({ card }: WhenWithCardInput) => tapCard(card);
    const whenWithReport = ({ report }: WhenWithReportInput) => idle() && flow().report(report);
    const whenSubmit = () => idle() && flow().submit();
    const whenWithTab = ({ tab }: WhenWithTabInput) => {
      state.tab = { phase: state.phase, sheet: tab };
      refresh();
    };
    const whenWithNote = ({ note }: WhenWithNoteInput) => toast(note);
    match(target ?? {})
      .with({ harbour: P.string }, whenWithHarbour)
      .with({ card: P.number }, whenWithCard)
      .with({ report: P.number }, whenWithReport)
      .with({ submit: true }, whenSubmit)
      .with({ tab: P.number }, whenWithTab)
      .with({ note: P.string }, whenWithNote)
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
  const tapIndex = (harborIndex: number) => {
    const harbour = specification.harbours[harborIndex];
    if (harbour) tapHarbour(harbour.id);
  };

  return { tap, tapIndex, hoverAt, deselect, hud };
}

export type Controller = ReturnType<typeof createController>;
