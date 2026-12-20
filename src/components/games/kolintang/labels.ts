/** Game-wide wording keys of "Nada Diagonal Kolintang" (values live in the game JSON `labels`). */

/**
 * Words that change with the kind of card. Placeholders: {i} a subscript
 * index, {p} a position, {card} / {counter} names, {pos} a position phrase,
 * {v} / {w} value words of the card and of the counter-card.
 */
type ModeKeys =
  /** Names: a card "s{i}", the counter-card, the corner sign over the positions. */
  | "card"
  | "counter"
  | "corner"
  /** A position in sentences and on answer plaques ("beat {p}"). */
  | "pos"
  /** Choice plaques: value 1, value 0, a number ({v}). */
  | "on"
  | "off"
  | "num"
  /** Value words in sentences: value 1, value 0, a number. */
  | "word1"
  | "word0"
  | "wordNum"
  /** In-world text on a bar: value 1, value 0 ({p} is the bar's position). */
  | "cell1"
  | "cell0"
  /** A lane won, a lane copied (the card survives), 0 offered as a value. */
  | "good"
  | "same"
  | "zero"
  /** Rio's question about card k. */
  | "ask";

export type ModeWords = Record<ModeKeys, string>;

/** HUD chips and floating words. */
type HudKeys =
  | "hudStep"
  | "hudPatience"
  | "hudBlemish"
  | "hudLane"
  | "hudTokens"
  | "floatOk"
  | "floatSame"
  | "floatWrong"
  | "floatWaste";

/** In-world signs. */
type SignKeys =
  | "unknownCell"
  | "backCell"
  | "dotsDown"
  | "tail"
  | "bluffName"
  | "nameBeaten"
  | "nameSame"
  | "signSusun"
  | "signBalik"
  | "signTanya"
  | "signNilai"
  | "signTambah"
  | "signWait"
  | "optNone"
  | "optSame"
  | "optDone";

/** What a step says when it opens. */
type IntroKeys = "introSusun" | "introBalik" | "introNilai" | "introTambah";

/** Composing, flipping, answering. */
type MoveKeys =
  | "susunDone"
  | "flipGood"
  | "flipWaste"
  | "flipNone"
  | "balikDone"
  | "doneEarly"
  | "counterIdle"
  | "tanyaOk"
  | "tanyaFar"
  | "tanyaAgree"
  | "tanyaUnknown"
  | "tanyaNone"
  | "tanyaSame"
  | "nilaiOk"
  | "tambahDone";

/** Endings. */
type EndKeys = "winNote" | "losePatience" | "loseTokens";

export type Labels = Record<HudKeys | SignKeys | IntroKeys | MoveKeys | EndKeys, string> & {
  readonly modes: Record<"biner" | "himpunan" | "fungsi", ModeWords>;
};
