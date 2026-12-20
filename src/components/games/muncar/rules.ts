import { constant, includes, without } from "lodash-es";
import { match } from "ts-pattern";
import {
  beyond,
  crateAt,
  farFor,
  free,
  inWindow,
  machineAt,
  pillarAt,
  walkable,
  type Board,
  type Crate,
} from "./board";
import { addSlips, balance, embed, keepsClass, multiplySlips, natural, onQuay, shiftOf, step } from "./slips";
import type { Direction, Slip, Specification } from "./types";
import { after, made, Outcome, refused, Result } from "./rules-outcomes";

function pushAway(specification: Specification, board: Board, crate: Crate, direction: Direction): Result {
  const { at } = crate;
  const { crates, filled, loaded } = board;
  const { merge, goal } = specification;
  const to = step(at, direction);
  const drift = crate.drift + shiftOf(direction);
  const rest = without(crates, crate);
  if (!natural(to)) return refused({ kind: "sea", crate, to });
  if (beyond(specification, to)) {
    if (drift !== 0) return refused({ kind: "farInked", crate });
    const stall = farFor(specification, board, crate.base);
    if (stall < 0) return refused({ kind: "farNone", crate, to });
    return {
      outcome: { kind: "far", crate, stall },
      next: after(board, at, rest, { filled: [...filled, stall] }),
      hasInk: false,
    };
  }
  const other = crateAt(board, to);
  if (other && merge) {
    const sum = addSlips(at, other.at);
    const born = made(board, sum, crate.base + other.base, crate.drift + other.drift, "merge");
    const isOk =
      inWindow(specification, sum) && free(specification, { ...board, wahyu: at, crates: without(rest, other) }, sum);
    if (!isOk) return refused({ kind: "mergeStuck", crate, other, to: sum });
    return {
      outcome: { kind: "merge", crate, other, made: born },
      next: after(board, at, [...without(rest, other), born], { made: board.made + 1 }),
      hasInk: false,
    };
  }
  const machine = machineAt(specification, to);
  if (machine) {
    const factor = balance(machine.by);
    const product = multiplySlips(at, machine.by);
    const born = made(board, product, crate.base * factor, crate.drift * factor, "machine");
    const isOk =
      inWindow(specification, product) && free(specification, { ...board, wahyu: at, crates: rest }, product);
    if (!isOk) return refused({ kind: "machineStuck", crate, machine, to: product });
    return {
      outcome: { kind: "machine", crate, machine, made: born },
      next: after(board, at, [...rest, born], { made: board.made + 1 }),
      hasInk: false,
    };
  }
  if (other || pillarAt(specification, to)) return refused({ kind: "stuck", crate, to });
  const moved: Crate = { ...crate, at: to, drift };
  const hasInk = !keepsClass(direction);
  if (goal === "quay" && drift === 0 && onQuay(to)) {
    const isBaseBelowBase = ({ base }: Crate) => base < crate.base;
    const smaller = rest.find(isBaseBelowBase);
    if (smaller) return refused({ kind: "early", crate, smaller });
    return {
      outcome: { kind: "push", crate, moved, isLoaded: true },
      next: after(board, at, rest, { loaded: [...loaded, crate.base] }),
      hasInk,
    };
  }
  return { outcome: { kind: "push", crate, moved, isLoaded: false }, next: after(board, at, [...rest, moved]), hasInk };
}

/** One step of Wahyu in direction `dir` (one of the eight neighbours). */
export function move(specification: Specification, board: Board, direction: Direction): Result {
  const into = step(board.wahyu, direction);
  if (!walkable(specification, into)) return refused({ kind: "wall", hasSea: into[0] < -1 || into[1] < -1 });
  const crate = crateAt(board, into);
  if (crate) return pushAway(specification, board, crate, direction);
  if (pillarAt(specification, into) || machineAt(specification, into)) return refused({ kind: "bump" });
  return { outcome: { kind: "walk" }, next: { ...board, wahyu: into }, hasInk: false };
}

export type ShedChoice = "pair" | "flip" | "bare";

export type ShedOutcome =
  | { readonly kind: "shed"; readonly shedNumber: number; readonly made: Crate }
  | { readonly kind: "shedWrong"; readonly shedNumber: number; readonly choice: Exclude<ShedChoice, "pair"> }
  | { readonly kind: "shedBusy"; readonly shedNumber: number; readonly to: Slip };

/** Writes the shed's natural number n as a slip and carries it into the hall: only n_ℤ = ⟨n, 0⟩ is right. */
export function fromShed(
  specification: Specification,
  board: Board,
  slot: number,
  choice: ShedChoice
): { outcome: ShedOutcome; next: Board | null } {
  const shedNumber = (specification.shed ?? [])[slot] ?? 0;
  if (choice !== "pair") return { outcome: { kind: "shedWrong", shedNumber, choice }, next: null };
  const to = embed(shedNumber);
  if (!includes(board.shed, slot) || !inWindow(specification, to) || !free(specification, board, to))
    return { outcome: { kind: "shedBusy", shedNumber, to }, next: null };
  const born = made(board, to, shedNumber, 0, "shed");
  return {
    outcome: { kind: "shed", shedNumber, made: born },
    next: { ...board, crates: [...board.crates, born], shed: without(board.shed, slot), made: board.made + 1 },
  };
}

/** The eight steps, as (masuk, keluar) changes. */
export const DIRECTIONS: Direction[] = [
  [1, 1],
  [-1, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
  [-1, 1],
];

/** Moves the session counts as actions (walks, pushes and the shed), for the bell. */
export const counts = ({ kind }: Outcome | ShedOutcome) =>
  match(kind).with("walk", "push", "far", "merge", "machine", "shed", constant(true)).otherwise(constant(false));
