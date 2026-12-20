import type { BankId, Build } from "./types";

/** Game-wide wording keys of "Kedai Tepian Musi" (values live in the game JSON `labels`). */
export interface Labels {
  readonly hudStop: string;
  readonly hudAsk: string;
  readonly hudMoves: string;
  readonly hudDesync: string;
  readonly hudTranslate: string;
  readonly hudCheck: string;
  readonly hudPatience: string;
  /** Bank names, and "{bank} · {set}" on each bank's sign. */
  readonly bank: Record<BankId, string>;
  readonly bankSign: string;
  /** The set each build makes, for the bank sign. */
  readonly buildSet: Record<Build, string>;
  /** Records on the rafts: "[{a}, {b}]", "{p : p < {x}}" and so on. */
  readonly slipText: string;
  readonly fractionText: string;
  readonly cutText: string;
  /** A slip's own pair written as a set: "⟨{a}, {b}⟩ = {{{a}}, {{a}, {b}}}", and with the rival pairs ‖a, b‖. */
  readonly pairSet: string;
  readonly pairSetAlt: string;
  /** Lamps of the real level: "∈ potongan √{s}", "< {root}…". */
  readonly cutIn: string;
  readonly cutOut: string;
  readonly decimalBelowText: string;
  readonly decimalAboveText: string;
  /** Goal signs. */
  readonly goal: Record<"eq" | "le" | "ge", string>;
  readonly goalBest: string;
  readonly goalDone: string;
  /** Automatic plaques. */
  readonly translatePlaque: string;
  readonly forgetPlaque: string;
  readonly claimPlaque: string;
  readonly repeatPlaque: string;
  /** Toasts. */
  readonly introRoute: string;
  readonly introPlain: string;
  readonly introAsk: string;
  readonly raftInformation: Record<Build, string>;
  readonly plainInformation: string;
  readonly full: string;
  readonly fullHint: string;
  readonly raw: string;
  readonly none: string;
  readonly translated: string;
  readonly translateIdle: string;
  readonly translatePlain: string;
  readonly tidyIdle: string;
  readonly forgetLocked: string;
  readonly forgetDone: string;
  readonly forgetIdle: string;
  readonly verifiedNow: string;
  readonly stopDone: string;
  readonly claimLow: string;
  readonly claimHigh: string;
  readonly claimGood: string;
  readonly claimNot: string;
  readonly claimGrid: string;
  readonly askWrong: string;
  /** Floating marks. */
  readonly floatDesync: string;
  readonly floatSame: string;
  readonly floatNotSame: string;
  readonly winNote: string;
  readonly lose: string;
}
