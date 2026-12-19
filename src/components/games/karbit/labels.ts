import type { SourceKind } from "./types";

/** Game-wide wording keys of "Meriam Karbit Kapuas" (values live in the game JSON `labels`). */

/** Wording that depends on what a volley plays. */
export interface SourceWords {
  /** Board title while this kind of volley waits or plays. */
  readonly title: string;
  /** Board line under the label: the firing rule. */
  readonly sub: string;
  /** Why cannon {n} had to fire (shown when it stayed silent). */
  readonly fire: string;
  /** Why cannon {n} had to stay silent (shown when it fired). */
  readonly silent: string;
  /** Said when the volley is clean; {bits} is the recorded pattern. */
  readonly done: string;
}

export interface Labels {
  readonly hudRound: string;
  readonly hudKarbit: string;
  readonly hudBlemish: string;
  readonly hudTempo: string;
  readonly tempoNormal: string;
  readonly tempoSlow: string;
  readonly startSign: string;
  readonly againSign: string;
  readonly tempoSign: string;
  readonly dotsSign: string;
  readonly undefinedValue: string;
  readonly subDigits: string;
  readonly headRecord: string;
  readonly headSent: string;
  readonly listTitle: string;
  readonly judgeTitle: string;
  readonly introSalvo: string;
  readonly sources: Record<SourceKind, SourceWords>;
  readonly retry: string;
  readonly slowOn: string;
  readonly slowOff: string;
  readonly floatFire: string;
  readonly floatMiss: string;
  readonly floatWrong: string;
  readonly floatOk: string;
  readonly winNote: string;
  readonly loseKarbit: string;
}
