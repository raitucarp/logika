import type { LawKey } from "./laws";

/** Game-wide wording keys of "Uji Laik Sandeq Mandar" (values live in the game JSON `labels`). */
export interface Labels {
  hudCheck: string;
  hudPatience: string;
  hudLooks: string;
  hudMistakes: string;
  /** The law sign of each check ("{p}", "{t}", "{le}", "{zero}", "{one}", "{p}" … are filled in). */
  laws: Record<LawKey, string>;
  /** The two result lines of a tested case, per law with witness slots. */
  lines: Partial<Record<LawKey, string[]>>;
  /** Second line of an inverse law: the partner, a clock's list, none in the boat. */
  tailYes: string;
  tailList: string;
  tailNone: string;
  tailZero: string;
  tailClass: string;
  /** Third line of a tested case. */
  verdict: { hit: string; miss: string; unfair: string; found: string; notFound: string };
  /** Shown names of the witness slots (a, b, c, a′, q, r). */
  slots: Record<string, string>;
  slotEmpty: string;
  /** A slot's sign: "{name} = {val}". */
  slotText: string;
  /** Operation and relation symbols. */
  sym: { plus: string; times: string; eq: string; ne: string; le: string; nle: string; zle: string; znle: string; yes: string; no: string };
  dots: string;
  lookPlaque: string;
  accusePlaque: string;
  stampOk: string;
  stampFail: string;
  progressOk: string;
  progressFail: string;
  progressTodo: string;
  introWitness: string;
  introReason: string;
  introCut: string;
  newBoat: string;
  fillFirst: string;
  lookHit: string;
  lookMiss: string;
  lookFound: string;
  lookNotFound: string;
  unfair: { premise: string; zero: string; class: string };
  accuseMiss: string;
  notFound: string;
  hitDefault: string;
  triedCard: string;
  floatOk: string;
  floatWrong: string;
  winNote: string;
  loseTrust: string;
}
