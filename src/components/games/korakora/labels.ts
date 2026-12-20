import type { Verdict } from "./types";

/** Game-wide wording keys of "Kora-Kora Ternate Tidore" (values live in the game JSON `labels`). */
export interface Labels {
  readonly hudStep: string;
  readonly hudTrust: string;
  readonly hudMistakes: string;
  readonly hudMoves: string;
  readonly hudChain: string;
  readonly firstIsland: string;
  readonly secondIsland: string;
  /** "{island} · {set}" on each island's sign. */
  readonly islandSign: string;
  readonly pairText: string;
  readonly emptySet: string;
  /** Sign of a ghost slot: the fleet goes on. */
  readonly dots: string;
  /** Tag left at the home slot of a boat whose berth lies beyond the drawn quay: "→ {to}". */
  readonly farTag: string;
  /** Tag of a boat a rule found no berth for. */
  readonly lostTag: string;
  readonly pagePrevious: string;
  readonly pageNext: string;
  readonly claimPlaque: string;
  /** Verdict plaques: "{a} ≈ {b}" and so on. */
  readonly verdict: Record<Verdict, string>;
  /** Why the right verdict is right (said after a wrong pick). */
  readonly verdictWhy: Record<Verdict, string>;
  readonly verdictWrong: string;
  readonly chainTrace: string;
  readonly chainForward: string;
  readonly chainBackward: string;
  readonly introPlan: string;
  readonly introHand: string;
  readonly introRule: string;
  readonly introPutus: string;
  readonly introChain: string;
  readonly pickBoat: string;
  readonly notTurn: string;
  readonly wrongIsle: string;
  readonly boatIdle: string;
  readonly tooShort: string;
  readonly collide: string;
  readonly recall: string;
  readonly planDone: string;
  readonly planEmpty: string;
  readonly planFull: string;
  readonly handDone: string;
  readonly claimPlanRight: string;
  readonly claimPlanWrong: string;
  readonly claimRuleWrong: string;
  readonly ruleGood: string;
  readonly ruleClash: string;
  readonly ruleLost: string;
  readonly exploreNote: string;
  readonly triedCard: string;
  readonly countCheck: string;
  readonly chainBackFirst: string;
  readonly chainBackSecond: string;
  readonly chainStartFirst: string;
  readonly chainStartSecond: string;
  readonly chainRightForward: string;
  readonly chainRightBackward: string;
  readonly chainWrong: string;
  readonly chainDone: string;
  readonly floatOk: string;
  readonly floatWrong: string;
  readonly winNote: string;
  readonly loseTrust: string;
}
