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
  | { kind: "walk" }
  | { kind: "wall"; sea: boolean }
  | { kind: "bump" }
  | { kind: "stuck"; crate: Crate; to: Slip }
  | { kind: "sea"; crate: Crate; to: Slip }
  | { kind: "push"; crate: Crate; moved: Crate; loaded: boolean }
  | { kind: "early"; crate: Crate; smaller: Crate }
  | { kind: "far"; crate: Crate; stall: number }
  | { kind: "farNone"; crate: Crate; to: Slip }
  | { kind: "farInked"; crate: Crate }
  | { kind: "merge"; crate: Crate; other: Crate; made: Crate }
  | { kind: "mergeStuck"; crate: Crate; other: Crate; to: Slip }
  | { kind: "machine"; crate: Crate; machine: MachineSpec; made: Crate }
  | { kind: "machineStuck"; crate: Crate; machine: MachineSpec; to: Slip };

export interface Result {
  outcome: Outcome;
  next: Board | null;
  /** The step changed a crate's class (one correction on the slip). */
  ink: boolean;
}

const refused = (outcome: Outcome): Result => ({ outcome, next: null, ink: false });

const made = (board: Board, at: Slip, base: number, drift: number, origin: Crate["origin"]): Crate =>
  ({ id: `n${board.made + 1}`, at, born: at, base, drift, origin });

/** Wahyu steps onto `into` (the crate's old tile) and the crates change. */
const after = (board: Board, into: Slip, crates: Crate[], extra: Partial<Board> = {}): Board => ({ ...board, ...extra, wahyu: into, crates });

function pushAway(spec: Spec, board: Board, crate: Crate, dir: Dir): Result {
  const to = step(crate.at, dir);
  const drift = crate.drift + shiftOf(dir);
  const rest = without(board.crates, crate);
  if (!natural(to)) return refused({ kind: "sea", crate, to });
  if (beyond(spec, to)) {
    if (drift !== 0) return refused({ kind: "farInked", crate });
    const stall = farFor(spec, board, crate.base);
    if (stall < 0) return refused({ kind: "farNone", crate, to });
    return { outcome: { kind: "far", crate, stall }, next: after(board, crate.at, rest, { filled: [...board.filled, stall] }), ink: false };
  }
  const other = crateAt(board, to);
  if (other && spec.merge) {
    const sum = addSlips(crate.at, other.at);
    const born = made(board, sum, crate.base + other.base, crate.drift + other.drift, "merge");
    const ok = inWindow(spec, sum) && free(spec, { ...board, wahyu: crate.at, crates: without(rest, other) }, sum);
    if (!ok) return refused({ kind: "mergeStuck", crate, other, to: sum });
    return { outcome: { kind: "merge", crate, other, made: born }, next: after(board, crate.at, [...without(rest, other), born], { made: board.made + 1 }), ink: false };
  }
  const machine = machineAt(spec, to);
  if (machine) {
    const k = balance(machine.by);
    const product = mulSlips(crate.at, machine.by);
    const born = made(board, product, crate.base * k, crate.drift * k, "machine");
    const ok = inWindow(spec, product) && free(spec, { ...board, wahyu: crate.at, crates: rest }, product);
    if (!ok) return refused({ kind: "machineStuck", crate, machine, to: product });
    return { outcome: { kind: "machine", crate, machine, made: born }, next: after(board, crate.at, [...rest, born], { made: board.made + 1 }), ink: false };
  }
  if (other || pillarAt(spec, to)) return refused({ kind: "stuck", crate, to });
  const moved: Crate = { ...crate, at: to, drift };
  const ink = !keepsClass(dir);
  if (spec.goal === "quay" && drift === 0 && onQuay(to)) {
    const smaller = rest.find((c) => c.base < crate.base);
    if (smaller) return refused({ kind: "early", crate, smaller });
    return { outcome: { kind: "push", crate, moved, loaded: true }, next: after(board, crate.at, rest, { loaded: [...board.loaded, crate.base] }), ink };
  }
  return { outcome: { kind: "push", crate, moved, loaded: false }, next: after(board, crate.at, [...rest, moved]), ink };
}

/** One step of Wahyu in direction `dir` (one of the eight neighbours). */
export function move(spec: Spec, board: Board, dir: Dir): Result {
  const into = step(board.wahyu, dir);
  if (!walkable(spec, into)) return refused({ kind: "wall", sea: into[0] < -1 || into[1] < -1 });
  const crate = crateAt(board, into);
  if (crate) return pushAway(spec, board, crate, dir);
  if (pillarAt(spec, into) || machineAt(spec, into)) return refused({ kind: "bump" });
  return { outcome: { kind: "walk" }, next: { ...board, wahyu: into }, ink: false };
}

export type ShedChoice = "pair" | "flip" | "bare";

export type ShedOutcome =
  | { kind: "shed"; n: number; made: Crate }
  | { kind: "shedWrong"; n: number; choice: Exclude<ShedChoice, "pair"> }
  | { kind: "shedBusy"; n: number; to: Slip };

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
export const counts = (o: Outcome | ShedOutcome) =>
  match(o.kind).with("walk", "push", "far", "merge", "machine", "shed", () => true).otherwise(() => false);
