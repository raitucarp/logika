import { compact, constant, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { startChart, startTicks, startVertices } from "./ledger";
import { pending, startVoyage, type Voyage } from "./voyage";
import type { Goods, Labels, Pair, Phase, Specification } from "./types";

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
  vertexDraft: string[];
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

const whenHasChart = () => "chart" as const;
const whenHasWrite = () => "write" as const;
const otherwiseVoyage = () => "voyage" as const;

export const firstPhase = ({ chart, write }: Specification): Phase =>
  match(chart).when(constant(chart), whenHasChart).when(constant(write), whenHasWrite).otherwise(otherwiseVoyage);

export const createState = (specification: Specification): SessionState => ({
  phase: firstPhase(specification),
  charted: startChart(specification),
  ticks: startTicks(specification),
  vertexDraft: startVertices(specification),
  from: null,
  voyage: startVoyage(specification).voyage,
  warnings: specification.warnings,
  mistakes: 0,
  flagged: null,
  hover: null,
  tab: null,
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.harbour === otherTarget.harbour &&
  target.card === otherTarget.card &&
  target.report === otherTarget.report &&
  target.submit === otherTarget.submit &&
  target.tab === otherTarget.tab &&
  target.note === otherTarget.note;

export const goodsName = (labels: Labels, goods: Goods) => labels[`goods${upperFirst(goods)}`];

const phaseName = ({ phaseChart, phaseWrite, phaseVoyage }: Labels, phase: Phase) =>
  match(phase)
    .with("chart", constant(phaseChart))
    .with("write", constant(phaseWrite))
    .with("voyage", constant(phaseVoyage))
    .exhaustive();

/** HUD chips: the task, then what that task counts. */
export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudWarnings, hudPhase, hudCharted, hudFrom, none, hudDay, hudWater, hudOrders, hudCargo, hudTarget } = labels;
  const { orders, lanes, deadline, water, targetDays } = specification;
  const { voyage } = state;
  const settled = orders.length - pending(specification, voyage).length;
  const warn: HudItem = {
    label: hudWarnings,
    value: `${state.warnings}/${specification.warnings}`,
    tone: state.warnings <= 1 ? "bad" : "default",
  };
  const phase: HudItem = { label: hudPhase, value: phaseName(labels, state.phase) };
  const whenChart = () => [
    { label: hudCharted, value: `${state.charted.length}/${lanes.length}`, tone: "good" as const },
    { label: hudFrom, value: state.from ?? none, tone: state.from ? ("good" as const) : ("default" as const) },
    warn,
  ];
  const whenWrite = () => [warn];
  const whenVoyage = () => {
    const readGoodsName = (goods: Goods) => goodsName(labels, goods);
    return compact([
      {
        label: hudDay,
        value: `${voyage.day}/${deadline}`,
        tone: voyage.day >= deadline - 1 ? ("warn" as const) : ("default" as const),
      },
      {
        label: hudWater,
        value: `${voyage.water}/${water}`,
        tone: voyage.water <= 1 ? ("bad" as const) : ("default" as const),
      },
      { label: hudOrders, value: `${settled}/${orders.length}`, tone: "good" as const },
      { label: hudCargo, value: voyage.cargo.length ? join(map(voyage.cargo, readGoodsName), ", ") : none },
      { label: hudTarget, value: String(targetDays) },
    ]);
  };
  const rest = match(state.phase)
    .with("chart", whenChart)
    .with("write", whenWrite)
    .with("voyage", whenVoyage)
    .exhaustive();
  return [phase, ...rest];
}
