/** Game-wide wording keys of "Tangga Candi Berundak" (values live in the game JSON `labels`). */

type KindKeys<Prefix extends string> = Record<
  `${Prefix}Preorder` | `${Prefix}Partial` | `${Prefix}Linear` | `${Prefix}Strict` | `${Prefix}StrictLinear`,
  string
>;
type BelowKeys = Record<
  | "belowList"
  | "belowCardIn"
  | "belowCardOut"
  | "belowSubset"
  | "belowDivides"
  | "belowLength"
  | "belowPrefix"
  | "belowChain",
  string
>;
type TieKeys = Record<"tieList" | "tieDivides" | "tieLength" | "tieAny", string>;

export interface Labels extends KindKeys<"kind">, KindKeys<"kindDef">, BelowKeys, TieKeys {
  readonly hudBless: string;
  readonly hudHeight: string;
  readonly hudStones: string;
  readonly hudRound: string;
  readonly hudTime: string;
  readonly hudHold: string;
  readonly hudPhase: string;
  readonly none: string;
  readonly phaseStrip: string;
  readonly phaseBuild: string;
  readonly phaseClose: string;
  readonly phaseDone: string;
  readonly terraceSign: string;
  readonly gongSign: string;
  readonly lontarSign: string;
  readonly basketSign: string;
  readonly elderSign: string;
  readonly cardSlip: string;
  readonly cardEmpty: string;
  readonly listJoin: string;
  readonly tagBelow: string;
  readonly tagAbove: string;
  readonly tagTie: string;
  readonly tagFree: string;
  readonly tagClash: string;
  readonly relationBelow: string;
  readonly relationAbove: string;
  readonly relationTie: string;
  readonly relationFree: string;
  readonly relationClash: string;
  readonly slipLess: string;
  readonly slipLessOrEqual: string;
  readonly slipDiagonal: string;
  readonly slipCard: string;
  readonly slipDecoy: string;
  readonly whySelf: string;
  readonly whySelfCycle: string;
  readonly whyClashStrict: string;
  readonly whyClashTie: string;
  readonly whySame: string;
  readonly placeOk: string;
  readonly placeShare: string;
  readonly placeTie: string;
  readonly full: string;
  readonly lift: string;
  readonly hold: string;
  readonly holdStuck: string;
  readonly pickFirst: string;
  readonly needBuild: string;
  readonly needStrip: string;
  readonly needClose: string;
  readonly stripIntro: string;
  readonly burnOk: string;
  readonly burnWrong: string;
  readonly stripDone: string;
  readonly closeIntro: string;
  readonly addOk: string;
  readonly addReverse: string;
  readonly addFree: string;
  readonly closeDone: string;
  readonly gongRight: string;
  readonly gongWrong: string;
  readonly gongNote: string;
  readonly roundIntro: string;
  readonly roundLow: string;
  readonly roundTall: string;
  readonly floatOk: string;
  readonly floatGong: string;
  readonly loseBlessings: string;
  readonly loseTime: string;
  readonly winNote: string;
}
