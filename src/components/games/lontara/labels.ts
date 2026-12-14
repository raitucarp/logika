/** Game-wide wording keys of "Kamus Bolak-Balik Lontara" (values live in the game JSON `labels`). */

type PerDemand<P extends string> = Record<`${P}Kiri` | `${P}Kanan` | `${P}Dua`, string>;

export interface Labels
  extends PerDemand<"title">,
    PerDemand<"rule">,
    PerDemand<"explain">,
    PerDemand<"ok">,
    PerDemand<"how">,
    PerDemand<"whyLain"> {
  whyKiri: string;
  whyKanan: string;
  howLainKiri: string;
  howLainKanan: string;
  hudRound: string;
  hudInk: string;
  hudEntries: string;
  hudTide: string;
  listJoin: string;
  listLast: string;
  tripJoin: string;
  ujiSign: string;
  mustahilSign: string;
  dotsSign: string;
  emptyEntry: string;
  titleLain: string;
  explainLain: string;
  letterSigns: string;
  letterSpellings: string;
  countLine: string;
  roundIntro: string;
  noteSign: string;
  noteCard: string;
  noteCardNone: string;
  noteEmpty: string;
  missingEntry: string;
  failKiri: string;
  failKanan: string;
  failSame: string;
  failHopeless: string;
  okLain: string;
  okCompare: string;
  okTrip: string;
  late: string;
  floatDone: string;
  floatWrong: string;
  floatEntry: string;
  winNote: string;
  loseInk: string;
}
