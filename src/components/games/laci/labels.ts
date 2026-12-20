import type { RuleKey, Scheme } from "./types";

/** Game-wide wording keys of "Laci Kode Gang Pinggir" (values live in the game JSON `labels`). */

/** A candidate rule: its formula on the plaque and the verdict that explains it. */
export interface RuleWords {
  readonly sign: string;
  readonly verdict: string;
}

export interface Labels {
  readonly hudStep: string;
  readonly hudTrust: string;
  readonly hudBlemish: string;
  readonly hudPatience: string;
  readonly hudLeft: string;
  readonly hudGaps: string;
  readonly hudSent: string;
  readonly pagePrevious: string;
  readonly pageNext: string;
  readonly dotsSign: string;
  readonly amanSign: string;
  readonly emptyString: string;
  readonly pairText: string;
  readonly tripleText: string;
  readonly fractionText: string;
  readonly corner: Record<"pasangan" | "pecahan" | "biner", string>;
  readonly deskTata: string;
  readonly deskAsk: string;
  readonly deskCode: string;
  readonly deskUji: string;
  readonly codeBig: string;
  readonly subTata: Record<Scheme, string>;
  readonly subAsk: string;
  readonly subCode: string;
  readonly subCodeNext: string;
  readonly subUji: string;
  readonly introTata: string;
  readonly introAsk: string;
  readonly introCode: string;
  readonly introUji: string;
  readonly whyBebas: string;
  readonly whyZigzag: string;
  readonly whyPecahan: string;
  readonly whyPecahanDuplicate: string;
  readonly whyBiner: string;
  readonly whyBinerEmpty: string;
  readonly whyTripel: string;
  readonly decodeZigzag: string;
  readonly decodePecahan: string;
  readonly decodeBiner: string;
  readonly decodeTripel: string;
  readonly collide: string;
  readonly wrongTata: string;
  readonly merge: string;
  readonly tataDone: string;
  readonly gapsInformation: string;
  readonly okAsk: string;
  readonly wrongAsk: string;
  readonly wrongAskEmpty: string;
  readonly okCode: string;
  readonly partCode: string;
  readonly wrongCode: string;
  readonly cellIdleTata: string;
  readonly cellIdleAsk: string;
  readonly drawerIdleCode: string;
  readonly drawerIdleUji: string;
  readonly sentAlready: string;
  readonly ujiCrash: string;
  readonly ujiSafe: string;
  readonly ujiWrongSafe: string;
  readonly rules: Record<RuleKey, RuleWords>;
  readonly slow: string;
  readonly floatOk: string;
  readonly floatWrong: string;
  readonly floatCrash: string;
  readonly winNote: string;
  readonly loseTrust: string;
}
