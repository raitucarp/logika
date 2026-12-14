import type { RuleKey, Scheme } from "./types";

/** Game-wide wording keys of "Laci Kode Gang Pinggir" (values live in the game JSON `labels`). */

/** A candidate rule: its formula on the plaque and the verdict that explains it. */
export interface RuleWords {
  sign: string;
  verdict: string;
}

export interface Labels {
  hudStep: string;
  hudTrust: string;
  hudBlemish: string;
  hudPatience: string;
  hudLeft: string;
  hudGaps: string;
  hudSent: string;
  pagePrev: string;
  pageNext: string;
  dotsSign: string;
  amanSign: string;
  emptyString: string;
  pairText: string;
  tripleText: string;
  fractionText: string;
  corner: Record<"pasangan" | "pecahan" | "biner", string>;
  deskTata: string;
  deskAsk: string;
  deskCode: string;
  deskUji: string;
  codeBig: string;
  subTata: Record<Scheme, string>;
  subAsk: string;
  subCode: string;
  subCodeNext: string;
  subUji: string;
  introTata: string;
  introAsk: string;
  introCode: string;
  introUji: string;
  whyBebas: string;
  whyZigzag: string;
  whyPecahan: string;
  whyPecahanDup: string;
  whyBiner: string;
  whyBinerEmpty: string;
  whyTripel: string;
  decodeZigzag: string;
  decodePecahan: string;
  decodeBiner: string;
  decodeTripel: string;
  collide: string;
  wrongTata: string;
  merge: string;
  tataDone: string;
  gapsInfo: string;
  okAsk: string;
  wrongAsk: string;
  wrongAskEmpty: string;
  okCode: string;
  partCode: string;
  wrongCode: string;
  cellIdleTata: string;
  cellIdleAsk: string;
  drawerIdleCode: string;
  drawerIdleUji: string;
  sentAlready: string;
  ujiCrash: string;
  ujiSafe: string;
  ujiWrongSafe: string;
  rules: Record<RuleKey, RuleWords>;
  slow: string;
  floatOk: string;
  floatWrong: string;
  floatCrash: string;
  winNote: string;
  loseTrust: string;
}
