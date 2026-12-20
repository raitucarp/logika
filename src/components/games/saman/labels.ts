/** Game-wide wording keys of "Saf Penari Saman" (values live in the game JSON `labels`). */

type PerContract<Prefix extends string> = Record<
  `${Prefix}Surjektif` | `${Prefix}Injektif` | `${Prefix}Bijektif`,
  string
>;

export interface Labels
  extends
    PerContract<"title">,
    PerContract<"rule">,
    PerContract<"explain">,
    PerContract<"ok">,
    PerContract<"how">,
    PerContract<"why"> {
  readonly hudRound: string;
  readonly hudSpirit: string;
  readonly hudMoves: string;
  readonly hudBeats: string;
  readonly listJoin: string;
  readonly listLast: string;
  readonly tepukSign: string;
  readonly tolakSign: string;
  readonly dotsSign: string;
  readonly titleSaksi: string;
  readonly titleBalik: string;
  readonly ruleSaksi: string;
  readonly callNow: string;
  readonly callDone: string;
  readonly countLine: string;
  readonly roundIntro: string;
  readonly explainSaksi: string;
  readonly explainBalik: string;
  readonly explainKunci: string;
  readonly explainGulung: string;
  readonly okSaksi: string;
  readonly okSaksiNone: string;
  readonly okBalik: string;
  readonly howBalik: string;
  readonly howRoll: string;
  readonly howAlready: string;
  readonly howGulung: string;
  readonly whyBalikEmpty: string;
  readonly whyBalikShared: string;
  readonly whyTiedEmpty: string;
  readonly whyTiedShared: string;
  readonly refused: string;
  readonly missedRefuse: string;
  readonly wrongRefuse: string;
  readonly noRefuse: string;
  readonly unplaced: string;
  readonly late: string;
  readonly brokenEmpty: string;
  readonly brokenShared: string;
  readonly unshownEmpty: string;
  readonly unshownShared: string;
  readonly callsLeft: string;
  readonly markEmpty: string;
  readonly markShared: string;
  readonly markWrong: string;
  readonly answered: string;
  readonly answerEmpty: string;
  readonly answerShared: string;
  readonly answerWrong: string;
  readonly picked: string;
  readonly swapped: string;
  readonly rolled: string;
  readonly unrolled: string;
  readonly rollBusy: string;
  readonly rolledTarget: string;
  readonly lockedNote: string;
  readonly noteDancer: string;
  readonly noRug: string;
  readonly noteEmpty: string;
  readonly noteOne: string;
  readonly noteShared: string;
  readonly noteRolled: string;
  readonly floatDone: string;
  readonly floatWrong: string;
  readonly winNote: string;
  readonly loseSpirit: string;
}
