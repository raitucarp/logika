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
  readonly hudStep: string;
  readonly hudTrust: string;
  readonly hudMistakes: string;
  readonly hudCuts: string;
  readonly hudDescent: string;
  readonly hudClaim: string;
  readonly hudRound: string;
  readonly claimSign: string;
  readonly countSign: string;
  readonly dots: string;
  readonly root2: string;
  readonly verdict: Record<Verdict, string>;
  readonly verdictWrong: Record<Verdict, string>;
  readonly verdictRight: Record<Verdict, string>;
  readonly pickOverlap: string;
  readonly pickBare: string;
  readonly guessPlaque: string;
  readonly pairFloor: string;
  readonly pairPanel: string;
  readonly halve: string;
  readonly tool: Record<Tool, string>;
  readonly goldPlaque: string;
  readonly intro: Record<Step["kind"], string>;
  readonly lifted: string;
  readonly notOpposite: string;
  readonly laid: string;
  readonly guessFirst: string;
  readonly cutSingle: string;
  readonly guessWrong: string;
  readonly guessRight: string;
  readonly cutDone: string;
  readonly bottom: string;
  readonly parityDone: string;
  readonly nextClaim: string;
  readonly knownFloor: string;
  readonly floorOdd: string;
  readonly floorEven: string;
  readonly panelFirst: string;
  readonly knownPanel: string;
  readonly panelOdd: string;
  readonly panelEven: string;
  readonly halveEarly: string;
  readonly halved: string;
  readonly whyBelow: string;
  readonly whyAbove: string;
  readonly whyNegative: string;
  readonly whyBelowBound: string;
  readonly whyAboveBound: string;
  readonly known: string;
  readonly sortDone: string;
  readonly wrongPeg: string;
  readonly huntLeast: string;
  readonly huntForever: string;
  readonly huntBeaten: string;
  readonly flagMember: string;
  readonly flagBigger: string;
  readonly flagNotLeast: string;
  readonly fillOnMark: string;
  readonly fillMiss: string;
  readonly fillDone: string;
  readonly choiceWrong: string;
  readonly floatOk: string;
  readonly floatWrong: string;
  readonly floatFloor: string;
  readonly floatPanel: string;
  readonly floatMiss: string;
  readonly floatEven: string;
  readonly floatHalve: string;
  readonly floatCut: string;
  readonly floatFlag: string;
  readonly winNote: string;
  readonly loseTrust: string;
}
