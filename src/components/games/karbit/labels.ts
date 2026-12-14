import type { SourceKind } from "./types";

/** Game-wide wording keys of "Meriam Karbit Kapuas" (values live in the game JSON `labels`). */

/** Wording that depends on what a volley plays. */
export interface SourceWords {
  /** Board title while this kind of volley waits or plays. */
  title: string;
  /** Board line under the label: the firing rule. */
  sub: string;
  /** Why cannon {n} had to fire (shown when it stayed silent). */
  fire: string;
  /** Why cannon {n} had to stay silent (shown when it fired). */
  silent: string;
  /** Said when the volley is clean; {bits} is the recorded pattern. */
  done: string;
}

export interface Labels {
  hudRound: string;
  hudKarbit: string;
  hudBlemish: string;
  hudTempo: string;
  tempoNormal: string;
  tempoSlow: string;
  startSign: string;
  againSign: string;
  tempoSign: string;
  dotsSign: string;
  undefinedValue: string;
  subDigits: string;
  headRecord: string;
  headSent: string;
  listTitle: string;
  judgeTitle: string;
  introSalvo: string;
  sources: Record<SourceKind, SourceWords>;
  retry: string;
  slowOn: string;
  slowOff: string;
  floatFire: string;
  floatMiss: string;
  floatWrong: string;
  floatOk: string;
  winNote: string;
  loseKarbit: string;
}
