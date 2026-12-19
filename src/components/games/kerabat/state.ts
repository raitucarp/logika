import { compact, drop, filter, map, min, padStart, some, take, times } from "lodash-es";
import { P, match } from "ts-pattern";
import type { HudItem } from "../engine";
import { relationOf } from "./relation";
import { builtOf, type Houses } from "./rules";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Phase = "declare" | "place" | "audit";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  /** Villager figure (instance key: the name, or `name@plot` / `name@g` in audits). */
  readonly fig?: string;
  readonly plot?: number;
  readonly line?: number;
  readonly rope?: number;
  readonly declare?: number;
  readonly action?: "check" | "roofs" | "kabar" | "gate";
}

export interface SessionState {
  phase: Phase;
  houses: Houses;
  /** Villagers waiting at the gate, and those still on the road. */
  gate: string[];
  pending: string[];
  /** Testimonies struck out as false. */
  struck: number[];
  /** Villagers housed from the gate so far (news arrives by this count). */
  placed: number;
  roofs: number;
  labor: number;
  moves: number;
  chances: number;
  mistakes: number;
  proposal: number;
  sel: { readonly fig?: string; readonly plot?: number } | null;
  hover: Target | null;
  hoverKey: string;
  /** Explanations from the last council, shown again on hover. */
  readonly why: Map<string, string>;
  /** One-time teaching notes already shown. */
  readonly told: Set<string>;
  time: number | null;
  arriveIn: number;
  isBusy: boolean;
  isDone: boolean;
}

export const isAudit = ({ proposals }: Spec) => !!proposals?.length;
export const idOf = (key: string) => key.split("@")[0];

/** Houses and gate of one proposed grouping (villagers left out of every house wait at the gate). */
export function proposalState(spec: Spec, ix: number) {
  const { proposals, plots, villagers } = spec;
  const proposal = proposals?.[ix];
  const houses: Houses = times(plots, (plot) => (proposal?.houses[plot] ? [...proposal.houses[plot]] : null));
  const gate = filter(villagers, (id) => !some(proposal?.houses ?? [], (house) => house.includes(id)));
  return { houses, gate, pending: [] };
}

export function createState(spec: Spec): SessionState {
  const { villagers, declare, plots, arrive } = spec;
  const queue = spec.queue ?? villagers.length;
  const base: SessionState = {
    phase: match(spec)
      .when(() => isAudit(spec), () => "audit" as const)
      .when(() => declare, () => "declare" as const)
      .otherwise(() => "place" as const),
    houses: times(plots, () => null),
    gate: take(villagers, queue),
    pending: drop(villagers, queue),
    struck: [],
    placed: 0,
    roofs: spec.roofs,
    labor: spec.labor,
    moves: 0,
    chances: spec.chances,
    mistakes: 0,
    proposal: 0,
    sel: null,
    hover: null,
    hoverKey: "",
    why: new Map(),
    told: new Set(),
    time: spec.time ?? null,
    arriveIn: arrive ?? 0,
    isBusy: false,
    isDone: false,
  };
  return isAudit(spec) ? { ...base, ...proposalState(spec, 0) } : base;
}

export const relationNow = (spec: Spec, { placed, struck }: SessionState) => relationOf(spec, placed, struck);

/** Housings still needed before the next held-back testimony arrives, or null when none is left. */
export const nextNews = ({ testimonies }: Spec, state: SessionState) =>
  min(map(filter(testimonies ?? [], ({ after }) => (after ?? 0) > state.placed), ({ after }) => (after ?? 0) - state.placed)) ?? null;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { plotWord, none, hudTime, hudChances, hudProposal, hudGuess, guessValue, hudGate, hudRoofs, hudLabor, hudHouses, hudNews, hudPick } = labels;
  const { gateCap, proposals, strict, par } = spec;
  const news = nextNews(spec, state);
  const houses = builtOf(state.houses).length;
  const waiting = state.gate.length + state.pending.length;
  const cap = gateCap;
  const pick = match(state.sel)
    .with({ fig: P.string.minLength(1) }, ({ fig }) => idOf(fig))
    .with({ plot: P.number }, ({ plot }) => `${plotWord} ${plot + 1}`)
    .otherwise(() => none);
  const time: HudItem | null = state.time !== null ? { label: hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null;
  const chances: HudItem = { label: hudChances, value: `${state.chances}/${spec.chances}`, tone: state.chances <= 1 ? "bad" : "default" };
  if (state.phase === "audit")
    return [{ label: hudProposal, value: `${state.proposal + 1}/${proposals?.length ?? 1}` }, chances];
  if (state.phase === "declare") return compact([{ label: hudGuess, value: guessValue, tone: "warn" }, chances, time]);
  return compact([
    { label: hudGate, value: cap ? `${state.gate.length}/${cap}` : `${waiting}`, tone: cap && state.gate.length >= cap - 1 ? "warn" : "default" },
    { label: hudRoofs, value: `${state.roofs}`, tone: state.roofs === 0 ? "warn" : "default" },
    strict ? null : { label: hudLabor, value: `${state.labor}/${spec.labor}`, tone: state.moves > par ? "warn" : "good" },
    chances,
    { label: hudHouses, value: `${houses}` },
    news !== null ? { label: hudNews, value: `${news}`, tone: "warn" } : null,
    time,
    { label: hudPick, value: pick, tone: state.sel ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
