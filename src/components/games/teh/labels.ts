import type { OrderKind } from "./types";

/** Game-wide wording keys of "Racikan Teh Kerinci" (values live in the game JSON `labels`). */
export interface Labels {
  readonly hudOrder: string;
  readonly hudRails: string;
  readonly hudMistakes: string;
  readonly hudPatience: string;
  /** "⟨{a}, {b}⟩": a blend as written in the garden. */
  readonly pairText: string;
  /** "{x} × {y} = {z}": one product of a check. */
  readonly product: string;
  readonly axisLeaves: string;
  readonly axisWater: string;
  readonly ravineSign: string;
  readonly boardTitle: string;
  /** "lalu: {next}" under the current order ("lalu: {next} …" when more follow); `boardLast` for the last one. */
  readonly boardNext: string;
  readonly boardNextMore: string;
  readonly boardLast: string;
  readonly boardDone: string;
  /** The order as written on the board, by kind ({p}, {x}, {y}, {lo}, {hi}, {n}). */
  readonly order: Record<OrderKind, string>;
  readonly boundLow: string;
  readonly boundHigh: string;
  readonly hoverNew: string;
  readonly hoverOld: string;
  readonly hoverYoung: string;
  readonly hoverPicked: string;
  readonly hoverBlocked: string;
  readonly hoverRock: string;
  readonly hoverRavine: string;
  readonly hoverFactory: string;
  /** The general line read when an order opens, by kind. */
  readonly intro: Record<OrderKind, string>;
  readonly tapAgain: string;
  readonly young: string;
  readonly picked: string;
  readonly rock: string;
  readonly ravine: string;
  readonly factory: string;
  readonly blocked: string;
  readonly busy: string;
  /** Checks: {bush}, {target}, {l}, {r} (each "x × y = z"). */
  readonly goodSame: string;
  readonly wrongSame: string;
  readonly sumIs: string;
  readonly productIs: string;
  readonly wholeIs: string;
  readonly naiveTrap: string;
  /** "{s} − {r} = {d}" and, when the water came out negative, "… = {d} ∽ {u}". */
  readonly difference: string;
  readonly differenceFlip: string;
  readonly goodRange: string;
  readonly weakRange: string;
  readonly strongRange: string;
  readonly reuseNote: string;
  readonly newRailNote: string;
  readonly floatGood: string;
  readonly floatWrong: string;
  readonly floatReuse: string;
  readonly winNote: string;
  readonly losePatience: string;
  readonly loseStuck: string;
}
