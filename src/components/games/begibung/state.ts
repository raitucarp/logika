import { compact, findIndex, map, some } from "lodash-es";
import type { HudItem } from "../engine";
import type { ButtonId, KeyId } from "./panel-plan";
import type { End, Link } from "./rules";
import type { Probe } from "./sets";
import type { Labels, Spec, Step } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  item?: End;
  button?: ButtonId;
  key?: KeyId;
  card?: number;
}

/** Items lit after a move ("row:id" keys), good or bad. */
export interface Flash {
  keys: string[];
  tone: "good" | "bad";
}

/** What the far slots of an endless step show: a position and what the rule says there. */
export interface Far {
  side: "top" | "bottom";
  n: number;
  /** Null while a check waits for the player's answer. */
  probe: Probe | null;
}

export interface SessionState {
  step: number;
  links: Link[];
  /** Links of the steps already done (a later step may carry them). */
  history: Link[];
  selected: End | null;
  flipped: boolean;
  /** Three rows: the boards are joined and the straight links are drawn. */
  chained: boolean;
  /** Index of Baiq Nur's question after serving (null: none yet). */
  asking: number | null;
  card: number | null;
  crossed: number[];
  /** Index of the check being answered (null: still choosing). */
  checking: number | null;
  buffer: string;
  far: Far | null;
  hover: Target | null;
  flash: Flash | null;
  patience: number;
  mistakes: number;
  yielded: number;
  resisted: number;
  broken: number;
  /** Seconds of play, for Amaq Jamil's offers. */
  clock: number;
  offerLeft: number | null;
  offersDone: number;
  busy: boolean;
  done: boolean;
}

export const keyOf = (e: End) => `${e.row}:${e.id}`;

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    links: [],
    history: [],
    selected: null,
    flipped: false,
    chained: false,
    asking: null,
    card: null,
    crossed: [],
    checking: null,
    buffer: "",
    far: null,
    hover: null,
    flash: null,
    patience: spec.patience,
    mistakes: 0,
    yielded: 0,
    resisted: 0,
    broken: 0,
    clock: 0,
    offerLeft: null,
    offersDone: 0,
    busy: false,
    done: false,
  };
}

/** Links a step starts with: its given links (locked when the step says so) and, when carried, earlier ones. */
export function startLinks(step: Step, history: Link[]): Link[] {
  if (step.kind === "aturan") return [];
  const rowOf = (id: string) => findIndex(step.rows, (r) => some(r.items, { id }));
  const given = map(step.given ?? [], ([a, b]): Link => ({ up: rowOf(a), lo: rowOf(a) + 1, a, b, locked: !!step.lock }));
  if (step.kind !== "pasang" || !step.carry) return given;
  const inRow = (r: number, id: string) => some(step.rows[r].items, { id });
  const carried = history.filter((l) => inRow(0, l.a) && inRow(1, l.b)).map((l) => ({ ...l, up: 0, lo: 1, locked: true }));
  return [...given, ...carried];
}

export const blemishOf = (s: SessionState) => s.mistakes + s.yielded + s.broken;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const blemish = blemishOf(state);
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: blemish === 0 ? "good" : blemish <= 2 ? "warn" : "bad" },
    (spec.tempt ?? []).length > 0 ? { label: labels.hudResist, value: `${state.resisted}/${(spec.tempt ?? []).length}`, tone: "default" } : null,
  ] satisfies (HudItem | null)[]);
}
