import type { Verdict } from "./rules";
import type { Tool } from "./state";
import type { Step } from "./types";

/**
 * Game-wide wording keys of "Diagonal Tongkonan Toraja" (values live in the
 * game JSON `labels`). Placeholders: {m} {n} the claim, {mm} = m², {nn2} =
 * 2n², {o} the overlap tiles, {b} the bare tiles, {os} {bs} their sides,
 * {m0} {n0} the claim before a cut or a halving, {r} = m/2, {x} {y} {f}
 * marks, {sq} = p², {twice} = 2q², {bound} the fraction bound.
 */
export interface Labels {
  hudStep: string;
  hudTrust: string;
  hudMistakes: string;
  hudCuts: string;
  hudDescent: string;
  hudClaim: string;
  hudRound: string;
  claimSign: string;
  countSign: string;
  dots: string;
  root2: string;
  verdict: Record<Verdict, string>;
  verdictWrong: Record<Verdict, string>;
  verdictRight: Record<Verdict, string>;
  pickOverlap: string;
  pickBare: string;
  guessPlaque: string;
  pairFloor: string;
  pairPanel: string;
  halve: string;
  tool: Record<Tool, string>;
  goldPlaque: string;
  intro: Record<Step["kind"], string>;
  lifted: string;
  notOpposite: string;
  laid: string;
  guessFirst: string;
  cutSingle: string;
  guessWrong: string;
  guessRight: string;
  cutDone: string;
  bottom: string;
  parityDone: string;
  nextClaim: string;
  knownFloor: string;
  floorOdd: string;
  floorEven: string;
  panelFirst: string;
  knownPanel: string;
  panelOdd: string;
  panelEven: string;
  halveEarly: string;
  halved: string;
  whyBelow: string;
  whyAbove: string;
  whyNegative: string;
  whyBelowBound: string;
  whyAboveBound: string;
  known: string;
  sortDone: string;
  wrongPeg: string;
  huntLeast: string;
  huntForever: string;
  huntBeaten: string;
  flagMember: string;
  flagBigger: string;
  flagNotLeast: string;
  fillOnMark: string;
  fillMiss: string;
  fillDone: string;
  choiceWrong: string;
  floatOk: string;
  floatWrong: string;
  floatFloor: string;
  floatPanel: string;
  floatMiss: string;
  floatEven: string;
  floatHalve: string;
  floatCut: string;
  floatFlag: string;
  winNote: string;
  loseTrust: string;
}
