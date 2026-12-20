/** Game-wide wording keys of "Kamus Bolak-Balik Lontara" (values live in the game JSON `labels`). */

type PerDemand<Prefix extends string> = Record<`${Prefix}Kiri` | `${Prefix}Kanan` | `${Prefix}Dua`, string>;

export interface Labels
  extends
    PerDemand<"title">,
    PerDemand<"rule">,
    PerDemand<"explain">,
    PerDemand<"ok">,
    PerDemand<"how">,
    PerDemand<"whyLain"> {
  readonly whyKiri: string;
  readonly whyKanan: string;
  readonly howLainKiri: string;
  readonly howLainKanan: string;
  readonly hudRound: string;
  readonly hudInk: string;
  readonly hudEntries: string;
  readonly hudTide: string;
  readonly listJoin: string;
  readonly listLast: string;
  readonly tripJoin: string;
  readonly ujiSign: string;
  readonly mustahilSign: string;
  readonly dotsSign: string;
  readonly emptyEntry: string;
  readonly titleLain: string;
  readonly explainLain: string;
  readonly letterSigns: string;
  readonly letterSpellings: string;
  readonly countLine: string;
  readonly roundIntro: string;
  readonly noteSign: string;
  readonly noteCard: string;
  readonly noteCardNone: string;
  readonly noteEmpty: string;
  readonly missingEntry: string;
  readonly failKiri: string;
  readonly failKanan: string;
  readonly failSame: string;
  readonly failHopeless: string;
  readonly okLain: string;
  readonly okCompare: string;
  readonly okTrip: string;
  readonly late: string;
  readonly floatDone: string;
  readonly floatWrong: string;
  readonly floatEntry: string;
  readonly winNote: string;
  readonly loseInk: string;
}
