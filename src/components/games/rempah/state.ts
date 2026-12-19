import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { startChart, startTicks, startV } from "./ledger";
import { pending, startVoyage, type Voyage } from "./voyage";
import type { Goods, Labels, Pair, Phase, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly harbour?: string;
  readonly card?: number;
  readonly report?: number;
  readonly submit?: boolean;
  /** Sheet a board tab turns to (tall canvases: the ledger pages, then the orders). */
  readonly tab?: number;
  /** A sign that explains itself on hover. */
  readonly note?: string;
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
  /** The sheet picked with a tab, in the task it was picked in (other tasks show their own sheet first). */
  tab: { readonly phase: Phase; readonly sheet: number } | null;
  isBusy: boolean;
  isDone: boolean;
}

export const firstPhase = ({ chart, write }: Spec): Phase => match(chart)
  .when(() => chart, () => "chart" as const)
  .when(() => write, () => "write" as const)
  .otherwise(() => "voyage" as const);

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
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.harbour === otherTarget.harbour && target.card === otherTarget.card && target.report === otherTarget.report && target.submit === otherTarget.submit && target.tab === otherTarget.tab && target.note === otherTarget.note;

export const goodsName = (labels: Labels, goods: Goods) => labels[`goods${upperFirst(goods)}`];

const phaseName = ({ phaseChart, phaseWrite, phaseVoyage }: Labels, phase: Phase) =>
  match(phase)
    .with("chart", () => phaseChart)
    .with("write", () => phaseWrite)
    .with("voyage", () => phaseVoyage)
    .exhaustive();

/** HUD chips: the task, then what that task counts. */
export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudWarnings, hudPhase, hudCharted, hudFrom, none, hudDay, hudWater, hudOrders, hudCargo, hudPar } = labels;
  const { orders, lanes, deadline, water, par } = spec;
  const { voyage } = state;
  const settled = orders.length - pending(spec, voyage).length;
  const warn: HudItem = { label: hudWarnings, value: `${state.warnings}/${spec.warnings}`, tone: state.warnings <= 1 ? "bad" : "default" };
  const phase: HudItem = { label: hudPhase, value: phaseName(labels, state.phase) };
  const rest = match(state.phase)
    .with("chart", () => [
      { label: hudCharted, value: `${state.charted.length}/${lanes.length}`, tone: "good" as const },
      { label: hudFrom, value: state.from ?? none, tone: state.from ? ("good" as const) : ("default" as const) },
      warn,
    ])
    .with("write", () => [warn])
    .with("voyage", () =>
      compact([
        { label: hudDay, value: `${voyage.day}/${deadline}`, tone: voyage.day >= deadline - 1 ? ("warn" as const) : ("default" as const) },
        { label: hudWater, value: `${voyage.water}/${water}`, tone: voyage.water <= 1 ? ("bad" as const) : ("default" as const) },
        { label: hudOrders, value: `${settled}/${orders.length}`, tone: "good" as const },
        { label: hudCargo, value: voyage.cargo.length ? join(map(voyage.cargo, (g) => goodsName(labels, g)), ", ") : none },
        { label: hudPar, value: String(par) },
      ])
    )
    .exhaustive();
  return [phase, ...rest];
}

