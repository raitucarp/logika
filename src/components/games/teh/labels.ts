import type { OrderKind } from "./types";

/** Game-wide wording keys of "Racikan Teh Kerinci" (values live in the game JSON `labels`). */
export interface Labels {
  hudOrder: string;
  hudRails: string;
  hudMistakes: string;
  hudPatience: string;
  /** "⟨{a}, {b}⟩": a blend as written in the garden. */
  pairText: string;
  /** "{x} × {y} = {z}": one product of a check. */
  product: string;
  axisLeaves: string;
  axisWater: string;
  ravineSign: string;
  boardTitle: string;
  /** "lalu: {next}" under the current order ("lalu: {next} …" when more follow); `boardLast` for the last one. */
  boardNext: string;
  boardNextMore: string;
  boardLast: string;
  boardDone: string;
  /** The order as written on the board, by kind ({p}, {x}, {y}, {lo}, {hi}, {n}). */
  order: Record<OrderKind, string>;
  boundLo: string;
  boundHi: string;
  hoverNew: string;
  hoverOld: string;
  hoverYoung: string;
  hoverPicked: string;
  hoverBlocked: string;
  hoverRock: string;
  hoverRavine: string;
  hoverFactory: string;
  /** The general line read when an order opens, by kind. */
  intro: Record<OrderKind, string>;
  tapAgain: string;
  young: string;
  picked: string;
  rock: string;
  ravine: string;
  factory: string;
  blocked: string;
  busy: string;
  /** Checks: {bush}, {target}, {l}, {r} (each "x × y = z"). */
  goodSame: string;
  wrongSame: string;
  sumIs: string;
  productIs: string;
  wholeIs: string;
  naiveTrap: string;
  /** "{s} − {r} = {d}" and, when the water came out negative, "… = {d} ∽ {u}". */
  diff: string;
  diffFlip: string;
  goodRange: string;
  weakRange: string;
  strongRange: string;
  reuseNote: string;
  newRailNote: string;
  floatGood: string;
  floatWrong: string;
  floatReuse: string;
  winNote: string;
  losePatience: string;
  loseStuck: string;
}
