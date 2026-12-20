/**
 * Game-wide wording keys of "Daftar Undangan Palang Pintu" (values live in
 * the game JSON `labels`). Placeholders: {h} a house tag, {h2} another
 * house, {set} a list such as {B, M}, {card} a list card, {k} / {n} / {u}
 * / {r} numbers, {who} a speaker, {far} a far house, {fact} a sentence.
 * Variable names never clash with the set braces of the wording.
 */

/** Words of one kind of clue: the fact on its plaque and the sentence its speaker says. */
export interface ClueWords {
  readonly sign: string;
  readonly say: string;
  /** "undang" and "jika": the negated forms. */
  readonly signNot?: string;
  readonly sayNot?: string;
}

/** HUD chips and floating words. */
type HudKeys =
  "hudStep" | "hudTrust" | "hudBlemish" | "hudSeals" | "hudSealsValue" | "floatOk" | "floatWrong" | "floatGuess";

/** In-world names and cells. */
type BoardKeys =
  | "corner"
  | "rowName"
  | "abarName"
  | "dName"
  | "claimName"
  | "unmaskName"
  | "cellOut"
  | "cellUnknown"
  | "tail"
  | "dotsDown"
  | "emptySet"
  | "setText"
  | "cardHeld"
  | "cardGive"
  | "in"
  | "notIn"
  | "inWord"
  | "notInWord"
  | "ownIn"
  | "ownOut"
  | "abarIn"
  | "abarOut"
  | "memberIn"
  | "memberOut";

/** The sign above the plaques. */
type SignKeys =
  | "signTebak"
  | "signDiag"
  | "signAbar"
  | "signTuding"
  | "signCoba"
  | "signDiri"
  | "signKartu"
  | "signSisa"
  | "signD"
  | "signX"
  | "signKembar"
  | "signDone";

/** Plaques. */
type PlaqueKeys = "clueSign" | "sealList" | "optAt" | "optFar" | "optNone" | "optMustahil";

/** What a step says when it opens. */
type IntroKeys =
  "introTebak" | "introTuding" | "introTudingFar" | "introCoba" | "introDiri" | "introHitung" | "introJebak";

/** Deciding houses and reading clues. */
type TebakKeys =
  | "okDiag"
  | "okAbar"
  | "guess"
  | "wrongForced"
  | "wrongGuess"
  | "tebakDone"
  | "decided"
  | "cellIdle"
  | "sealOpened"
  | "clueIdle";

/** Unmasking, trying, writing, counting, trapping, riddles. */
type MoveKeys =
  | "tudingOk"
  | "tudingFar"
  | "tudingAgree"
  | "tudingUnknown"
  | "tudingNone"
  | "cobaFlip"
  | "cobaMatch"
  | "cobaBreak"
  | "cobaOther"
  | "cobaEarly"
  | "cobaDone"
  | "diriOk"
  | "diriWrong"
  | "diriDone"
  | "hitungOk"
  | "hitungWrong"
  | "hitungSisa"
  | "hitungHeld"
  | "hitungNotAbar"
  | "hitungDone"
  | "jebakFeed"
  | "jebakNoFeed"
  | "jebakFedAlready"
  | "jebakDDone"
  | "jebakX"
  | "jebakNotD"
  | "jebakTwin"
  | "jebakNotTwin"
  | "jebakSelf"
  | "pilihWrong";

/** Endings. */
type EndKeys = "winNote" | "loseTrust";

export type Labels = Record<
  HudKeys | BoardKeys | SignKeys | PlaqueKeys | IntroKeys | TebakKeys | MoveKeys | EndKeys,
  string
> & {
  /** Short speaker names on plaques and full names in sentences. */
  readonly who: Record<
    "babe" | "romlah" | "jali" | "warga",
    { readonly short: string; readonly full: string; readonly seal: string }
  >;
  readonly clues: Record<"undang" | "daftar" | "jumlah" | "sama" | "jika" | "satu" | "diri", ClueWords>;
};
