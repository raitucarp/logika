import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { startChart, startTicks, startV } from "./ledger";
import { pending, startVoyage, type Voyage } from "./voyage";
import type { Goods, Labels, Pair, Phase, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** The two boards (on tall canvases only one shows at a time). */
export type BoardName = "ledger" | "orders";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  harbour?: string;
  card?: number;
  report?: number;
  submit?: boolean;
  tab?: BoardName;
  /** A sign that explains itself on hover. */
  note?: string;
}

export interface SessionState {
  phase: Phase;
  /** Lanes drawn on the chart. */
  charted: Pair[];
  /** Ticks on the ledger page (write task) and the harbours written into V. */
  ticks: boolean[];
  vDraft: string[];
  /** Harbour a new lane starts from (chart task). */
  from: string | null;
  voyage: Voyage;
  warnings: number;
  mistakes: number;
  /** A ledger card the harbour master pointed at. */
  flagged: number | null;
  hover: Target | null;
  /** The board picked with a tab, in the task it was picked in (other tasks show their own board first). */
  tab: { phase: Phase; board: BoardName } | null;
  busy: boolean;
  done: boolean;
}

export const firstPhase = (spec: Spec): Phase => (spec.chart ? "chart" : spec.write ? "write" : "voyage");

export const createState = (spec: Spec): SessionState => ({
  phase: firstPhase(spec),
  charted: startChart(spec),
  ticks: startTicks(spec),
  vDraft: startV(spec),
  from: null,
  voyage: startVoyage(spec).v,
  warnings: spec.warnings,
  mistakes: 0,
  flagged: null,
  hover: null,
  tab: null,
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.harbour === b.harbour && a.card === b.card && a.report === b.report && a.submit === b.submit && a.tab === b.tab && a.note === b.note;

export const goodsName = (labels: Labels, g: Goods) => labels[`goods${upperFirst(g) as Capitalize<Goods>}`];

const phaseName = (labels: Labels, phase: Phase) =>
  match(phase)
    .with("chart", () => labels.phaseChart)
    .with("write", () => labels.phaseWrite)
    .with("voyage", () => labels.phaseVoyage)
    .exhaustive();

/** HUD chips: the task, then what that task counts. */
export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const v = state.voyage;
  const settled = spec.orders.length - pending(spec, v).length;
  const warn: HudItem = { label: labels.hudWarnings, value: `${state.warnings}/${spec.warnings}`, tone: state.warnings <= 1 ? "bad" : "default" };
  const phase: HudItem = { label: labels.hudPhase, value: phaseName(labels, state.phase) };
  const rest = match(state.phase)
    .with("chart", () => [
      { label: labels.hudCharted, value: `${state.charted.length}/${spec.lanes.length}`, tone: "good" as const },
      { label: labels.hudFrom, value: state.from ?? labels.none, tone: state.from ? ("good" as const) : ("default" as const) },
      warn,
    ])
    .with("write", () => [warn])
    .with("voyage", () =>
      compact([
        { label: labels.hudDay, value: `${v.day}/${spec.deadline}`, tone: v.day >= spec.deadline - 1 ? ("warn" as const) : ("default" as const) },
        { label: labels.hudWater, value: `${v.water}/${spec.water}`, tone: v.water <= 1 ? ("bad" as const) : ("default" as const) },
        { label: labels.hudOrders, value: `${settled}/${spec.orders.length}`, tone: "good" as const },
        { label: labels.hudCargo, value: v.cargo.length ? join(map(v.cargo, (g) => goodsName(labels, g)), ", ") : labels.none },
        { label: labels.hudPar, value: String(spec.par) },
      ])
    )
    .exhaustive();
  return [phase, ...rest];
}

