import { includes, without } from "lodash-es";
import { match } from "ts-pattern";
import { beyond, crateAt, farFor, free, inWindow, machineAt, pillarAt, walkable, type Board, type Crate } from "./board";
import { addSlips, balance, embed, keepsClass, mulSlips, natural, onQuay, shiftOf, step } from "./slips";
import type { Dir, MachineSpec, Slip, Spec } from "./types";

/**
 * Pure rules of the hall: what one step of Wahyu does. A push along the
 * diagonal keeps a crate's class; any other push shifts it (a correction,
 * "coretan"). No slip may hold a negative count, so a crate never goes
 * past the quay edge. Crates pushed out over the far edge travel along their
 * diagonal to the far stall of their class, if one waits there. With
 * `merge`, a crate pushed into another adds the slips; a crate pushed into a
 * machine is multiplied. Refused steps return `next: null`.
 */

export type Outcome =
  | { readonly kind: "walk" }
  | { readonly kind: "wall"; readonly hasSea: boolean }
  | { readonly kind: "bump" }
  | { readonly kind: "stuck"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "sea"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "push"; readonly crate: Crate; readonly moved: Crate; readonly isLoaded: boolean }
  | { readonly kind: "early"; readonly crate: Crate; readonly smaller: Crate }
  | { readonly kind: "far"; readonly crate: Crate; readonly stall: number }
  | { readonly kind: "farNone"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "farInked"; readonly crate: Crate }
  | { readonly kind: "merge"; readonly crate: Crate; readonly other: Crate; readonly made: Crate }
  | { readonly kind: "mergeStuck"; readonly crate: Crate; readonly other: Crate; readonly to: Slip }
  | { readonly kind: "machine"; readonly crate: Crate; readonly machine: MachineSpec; readonly made: Crate }
  | { readonly kind: "machineStuck"; readonly crate: Crate; readonly machine: MachineSpec; readonly to: Slip };

export interface Result {
  readonly outcome: Outcome;
  readonly next: Board | null;
  /** The step changed a crate's class (one correction on the slip). */
  readonly hasInk: boolean;
}

const refused = (outcome: Outcome): Result => ({ outcome, next: null, hasInk: false });

const made = ({ made }: Board, at: Slip, base: number, drift: number, origin: Crate["origin"]): Crate =>
  ({ id: `n${made + 1}`, at, born: at, base, drift, origin });

/** Wahyu steps onto `into` (the crate's old tile) and the crates change. */
const after = (board: Board, into: Slip, crates: Crate[], extra: Partial<Board> = {}): Board => ({ ...board, ...extra, wahyu: into, crates });

function pushAway(spec: Spec, board: Board, crate: Crate, direction: Dir): Result {
  const { at } = crate;
  const { crates, filled, loaded } = board;
  const { merge, goal } = spec;
  const to = step(at, direction);
  const drift = crate.drift + shiftOf(direction);
  const rest = without(crates, crate);
  if (!natural(to)) return refused({ kind: "sea", crate, to });
  if (beyond(spec, to)) {
    if (drift !== 0) return refused({ kind: "farInked", crate });
    const stall = farFor(spec, board, crate.base);
    if (stall < 0) return refused({ kind: "farNone", crate, to });
    return { outcome: { kind: "far", crate, stall }, next: after(board, at, rest, { filled: [...filled, stall] }), hasInk: false };
  }
  const other = crateAt(board, to);
  if (other && merge) {
    const sum = addSlips(at, other.at);
    const born = made(board, sum, crate.base + other.base, crate.drift + other.drift, "merge");
    const isOk = inWindow(spec, sum) && free(spec, { ...board, wahyu: at, crates: without(rest, other) }, sum);
    if (!isOk) return refused({ kind: "mergeStuck", crate, other, to: sum });
    return { outcome: { kind: "merge", crate, other, made: born }, next: after(board, at, [...without(rest, other), born], { made: board.made + 1 }), hasInk: false };
  }
  const machine = machineAt(spec, to);
  if (machine) {
    const k = balance(machine.by);
    const product = mulSlips(at, machine.by);
    const born = made(board, product, crate.base * k, crate.drift * k, "machine");
    const isOk = inWindow(spec, product) && free(spec, { ...board, wahyu: at, crates: rest }, product);
    if (!isOk) return refused({ kind: "machineStuck", crate, machine, to: product });
    return { outcome: { kind: "machine", crate, machine, made: born }, next: after(board, at, [...rest, born], { made: board.made + 1 }), hasInk: false };
  }
  if (other || pillarAt(spec, to)) return refused({ kind: "stuck", crate, to });
  const moved: Crate = { ...crate, at: to, drift };
  const hasInk = !keepsClass(direction);
  if (goal === "quay" && drift === 0 && onQuay(to)) {
    const smaller = rest.find(({ base }) => base < crate.base);
    if (smaller) return refused({ kind: "early", crate, smaller });
    return { outcome: { kind: "push", crate, moved, isLoaded: true }, next: after(board, at, rest, { loaded: [...loaded, crate.base] }), hasInk };
  }
  return { outcome: { kind: "push", crate, moved, isLoaded: false }, next: after(board, at, [...rest, moved]), hasInk };
}

/** One step of Wahyu in direction `dir` (one of the eight neighbours). */
export function move(spec: Spec, board: Board, direction: Dir): Result {
  const into = step(board.wahyu, direction);
  if (!walkable(spec, into)) return refused({ kind: "wall", hasSea: into[0] < -1 || into[1] < -1 });
  const crate = crateAt(board, into);
  if (crate) return pushAway(spec, board, crate, direction);
  if (pillarAt(spec, into) || machineAt(spec, into)) return refused({ kind: "bump" });
  return { outcome: { kind: "walk" }, next: { ...board, wahyu: into }, hasInk: false };
}

export type ShedChoice = "pair" | "flip" | "bare";

export type ShedOutcome =
  | { readonly kind: "shed"; readonly n: number; readonly made: Crate }
  | { readonly kind: "shedWrong"; readonly n: number; readonly choice: Exclude<ShedChoice, "pair"> }
  | { readonly kind: "shedBusy"; readonly n: number; readonly to: Slip };

/** Writes the shed's natural number n as a slip and carries it into the hall: only n_ℤ = ⟨n, 0⟩ is right. */
export function fromShed(spec: Spec, board: Board, slot: number, choice: ShedChoice): { outcome: ShedOutcome; next: Board | null } {
  const n = (spec.shed ?? [])[slot] ?? 0;
  if (choice !== "pair") return { outcome: { kind: "shedWrong", n, choice }, next: null };
  const to = embed(n);
  if (!includes(board.shed, slot) || !inWindow(spec, to) || !free(spec, board, to)) return { outcome: { kind: "shedBusy", n, to }, next: null };
  const born = made(board, to, n, 0, "shed");
  return { outcome: { kind: "shed", n, made: born }, next: { ...board, crates: [...board.crates, born], shed: without(board.shed, slot), made: board.made + 1 } };
}

/** The eight steps, as (masuk, keluar) changes. */
export const DIRS: Dir[] = [[1, 1], [-1, -1], [1, 0], [0, 1], [-1, 0], [0, -1], [1, -1], [-1, 1]];

/** Moves the session counts as actions (walks, pushes and the shed), for the bell. */
export const counts = ({ kind }: Outcome | ShedOutcome) =>
  match(kind).with("walk", "push", "far", "merge", "machine", "shed", () => true).otherwise(() => false);
