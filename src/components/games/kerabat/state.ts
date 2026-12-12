import { compact, drop, filter, map, min, padStart, some, take, times } from "lodash-es";
import type { HudItem } from "../engine";
import { relationOf } from "./relation";
import { builtOf, type Houses } from "./rules";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Phase = "declare" | "place" | "audit";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  /** Villager figure (instance key: the name, or `name@plot` / `name@g` in audits). */
  fig?: string;
  plot?: number;
  line?: number;
  rope?: number;
  declare?: number;
  action?: "check" | "roofs" | "kabar" | "gate";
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
  sel: { fig?: string; plot?: number } | null;
  hover: Target | null;
  hoverKey: string;
  /** Explanations from the last council, shown again on hover. */
  why: Map<string, string>;
  /** One-time teaching notes already shown. */
  told: Set<string>;
  time: number | null;
  arriveIn: number;
  busy: boolean;
  done: boolean;
}

export const isAudit = (spec: Spec) => !!spec.proposals?.length;
export const idOf = (key: string) => key.split("@")[0];

/** Houses and gate of one proposed grouping (villagers left out of every house wait at the gate). */
export function proposalState(spec: Spec, ix: number) {
  const p = spec.proposals?.[ix];
  const houses: Houses = times(spec.plots, (h) => (p?.houses[h] ? [...p.houses[h]] : null));
  const gate = filter(spec.villagers, (id) => !some(p?.houses ?? [], (m) => m.includes(id)));
  return { houses, gate, pending: [] as string[] };
}

export function createState(spec: Spec): SessionState {
  const queue = spec.queue ?? spec.villagers.length;
  const base: SessionState = {
    phase: isAudit(spec) ? "audit" : spec.declare ? "declare" : "place",
    houses: times(spec.plots, () => null),
    gate: take(spec.villagers, queue),
    pending: drop(spec.villagers, queue),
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
    arriveIn: spec.arrive ?? 0,
    busy: false,
    done: false,
  };
  return isAudit(spec) ? { ...base, ...proposalState(spec, 0) } : base;
}

export const relationNow = (spec: Spec, state: SessionState) => relationOf(spec, state.placed, state.struck);

/** Housings still needed before the next held-back testimony arrives, or null when none is left. */
export const nextNews = (spec: Spec, state: SessionState) =>
  min(map(filter(spec.testimonies ?? [], (t) => (t.after ?? 0) > state.placed), (t) => (t.after ?? 0) - state.placed)) ?? null;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const news = nextNews(spec, state);
  const houses = builtOf(state.houses).length;
  const waiting = state.gate.length + state.pending.length;
  const cap = spec.gateCap;
  const pick = state.sel?.fig ? idOf(state.sel.fig) : state.sel?.plot !== undefined ? `${labels.plotWord} ${state.sel.plot + 1}` : labels.none;
  const time: HudItem | null = state.time !== null ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null;
  const chances: HudItem = { label: labels.hudChances, value: `${state.chances}/${spec.chances}`, tone: state.chances <= 1 ? "bad" : "default" };
  if (state.phase === "audit")
    return [{ label: labels.hudProposal, value: `${state.proposal + 1}/${spec.proposals?.length ?? 1}` }, chances];
  if (state.phase === "declare") return compact([{ label: labels.hudGuess, value: labels.guessValue, tone: "warn" }, chances, time]);
  return compact([
    { label: labels.hudGate, value: cap ? `${state.gate.length}/${cap}` : `${waiting}`, tone: cap && state.gate.length >= cap - 1 ? "warn" : "default" },
    { label: labels.hudRoofs, value: `${state.roofs}`, tone: state.roofs === 0 ? "warn" : "default" },
    spec.strict ? null : { label: labels.hudLabor, value: `${state.labor}/${spec.labor}`, tone: state.moves > spec.par ? "warn" : "good" },
    chances,
    { label: labels.hudHouses, value: `${houses}` },
    news !== null ? { label: labels.hudNews, value: `${news}`, tone: "warn" } : null,
    time,
    { label: labels.hudPick, value: pick, tone: state.sel ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
