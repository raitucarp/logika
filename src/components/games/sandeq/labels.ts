import type { LawKey } from "./law-keys";

/** Game-wide wording keys of "Uji Laik Sandeq Mandar" (values live in the game JSON `labels`). */
export interface Labels {
  readonly hudCheck: string;
  readonly hudPatience: string;
  readonly hudLooks: string;
  readonly hudMistakes: string;
  /** The law sign of each check ("{p}", "{t}", "{le}", "{zero}", "{one}", "{p}" … are filled in). */
  readonly laws: Record<LawKey, string>;
  /** The two result lines of a tested case, per law with witness slots. */
  readonly lines: Partial<Record<LawKey, string[]>>;
  /** Second line of an inverse law: the partner, a clock's list, none in the boat. */
  readonly tailYes: string;
  readonly tailList: string;
  readonly tailNone: string;
  readonly tailZero: string;
  readonly tailClass: string;
  /** Third line of a tested case. */
  readonly verdict: {
    readonly hit: string;
    readonly miss: string;
    readonly unfair: string;
    readonly found: string;
    readonly notFound: string;
  };
  /** Shown names of the witness slots (a, b, c, a′, q, r). */
  readonly slots: Record<string, string>;
  readonly slotEmpty: string;
  /** A slot's sign: "{name} = {val}". */
  readonly slotText: string;
  /** Operation and relation symbols. */
  readonly symbols: {
    readonly plus: string;
    readonly times: string;
    readonly equal: string;
    readonly notEqual: string;
    readonly lessOrEqual: string;
    readonly nle: string;
    readonly zle: string;
    readonly znle: string;
    readonly yes: string;
    readonly no: string;
  };
  readonly dots: string;
  readonly lookPlaque: string;
  readonly accusePlaque: string;
  readonly stampOk: string;
  readonly stampFail: string;
  readonly progressOk: string;
  readonly progressFail: string;
  readonly progressTodo: string;
  readonly introWitness: string;
  readonly introReason: string;
  readonly introCut: string;
  readonly newBoat: string;
  readonly fillFirst: string;
  readonly lookHit: string;
  readonly lookMiss: string;
  readonly lookFound: string;
  readonly lookNotFound: string;
  readonly unfair: { readonly premise: string; readonly zero: string; readonly class: string };
  readonly accuseMiss: string;
  readonly notFound: string;
  readonly hitDefault: string;
  readonly triedCard: string;
  readonly floatOk: string;
  readonly floatWrong: string;
  readonly winNote: string;
  readonly loseTrust: string;
}
