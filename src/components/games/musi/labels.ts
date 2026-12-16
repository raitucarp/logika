import type { BankId, Build } from "./types";

/** Game-wide wording keys of "Kedai Tepian Musi" (values live in the game JSON `labels`). */
export interface Labels {
  hudStop: string;
  hudAsk: string;
  hudMoves: string;
  hudDesync: string;
  hudTranslate: string;
  hudCheck: string;
  hudPatience: string;
  /** Bank names, and "{bank} · {set}" on each bank's sign. */
  bank: Record<BankId, string>;
  bankSign: string;
  /** The set each build makes, for the bank sign. */
  buildSet: Record<Build, string>;
  /** Records on the rafts: "[{a}, {b}]", "{p : p < {x}}" and so on. */
  slipText: string;
  fracText: string;
  cutText: string;
  /** A slip's own pair written as a set: "⟨{a}, {b}⟩ = {{{a}}, {{a}, {b}}}", and with the rival pairs ‖a, b‖. */
  pairSet: string;
  pairSetAlt: string;
  /** Lamps of the real level: "∈ potongan √{s}", "< {root}…". */
  cutIn: string;
  cutOut: string;
  decBelow: string;
  decAbove: string;
  /** Goal signs. */
  goal: Record<"eq" | "le" | "ge", string>;
  goalBest: string;
  goalDone: string;
  /** Automatic plaques. */
  translatePlaque: string;
  forgetPlaque: string;
  claimPlaque: string;
  repeatPlaque: string;
  /** Toasts. */
  introRoute: string;
  introPlain: string;
  introAsk: string;
  raftInfo: Record<Build, string>;
  plainInfo: string;
  full: string;
  fullHint: string;
  raw: string;
  none: string;
  translated: string;
  translateIdle: string;
  translatePlain: string;
  tidyIdle: string;
  forgetLocked: string;
  forgetDone: string;
  forgetIdle: string;
  verifiedNow: string;
  stopDone: string;
  claimLow: string;
  claimHigh: string;
  claimGood: string;
  claimNot: string;
  claimGrid: string;
  askWrong: string;
  /** Floating marks. */
  floatDesync: string;
  floatSame: string;
  floatNotSame: string;
  winNote: string;
  lose: string;
}
