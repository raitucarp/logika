import type { Verdict } from "./types";

/** Game-wide wording keys of "Kora-Kora Ternate Tidore" (values live in the game JSON `labels`). */
export interface Labels {
  hudStep: string;
  hudTrust: string;
  hudMistakes: string;
  hudMoves: string;
  hudChain: string;
  islandA: string;
  islandB: string;
  /** "{island} · {set}" on each island's sign. */
  islandSign: string;
  pairText: string;
  emptySet: string;
  /** Sign of a ghost slot: the fleet goes on. */
  dots: string;
  /** Tag left at the home slot of a boat whose berth lies beyond the drawn quay: "→ {to}". */
  farTag: string;
  /** Tag of a boat a rule found no berth for. */
  lostTag: string;
  pagePrev: string;
  pageNext: string;
  claimPlaque: string;
  /** Verdict plaques: "{a} ≈ {b}" and so on. */
  verdict: Record<Verdict, string>;
  /** Why the right verdict is right (said after a wrong pick). */
  verdictWhy: Record<Verdict, string>;
  verdictWrong: string;
  chainTrace: string;
  chainF: string;
  chainG: string;
  introPlan: string;
  introHand: string;
  introRule: string;
  introPutus: string;
  introChain: string;
  pickBoat: string;
  notTurn: string;
  wrongIsle: string;
  boatIdle: string;
  tooShort: string;
  collide: string;
  recall: string;
  planDone: string;
  planEmpty: string;
  planFull: string;
  handDone: string;
  claimPlanRight: string;
  claimPlanWrong: string;
  claimRuleWrong: string;
  ruleGood: string;
  ruleClash: string;
  ruleLost: string;
  exploreNote: string;
  triedCard: string;
  countCheck: string;
  chainBackA: string;
  chainBackB: string;
  chainStartA: string;
  chainStartB: string;
  chainRightF: string;
  chainRightG: string;
  chainWrong: string;
  chainDone: string;
  floatOk: string;
  floatWrong: string;
  winNote: string;
  loseTrust: string;
}
