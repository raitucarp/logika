import { every, map } from "lodash-es";
import { match } from "ts-pattern";
import { isConstructive, judge, SLOT_KEYS, type Outcome } from "./laws";
import { parseEl } from "./numbers";
import type { BoatSpec, Card, Step } from "./types";

/**
 * Pure rules of the inspection. A check is settled by a witness that breaks
 * the law (the boat fails it), by the asked member in a cut step, or by a
 * reason plank Haruna accepts. Stars come from blemishes: every wrong
 * witness or wrong reason counts twice, every calculation beyond the free
 * ones once.
 */

/** What a check ends with: the boat passes it (✓) or fails it (✗). */
export type Stamp = "ok" | "fail";

/** Test the filled slots exactly (null while a slot is empty). */
export function testSlots(boat: BoatSpec, step: Step, slots: (string | null)[]): Outcome | null {
  const need = SLOT_KEYS[step.law].length;
  const filled = slots.slice(0, need);
  if (need === 0 || filled.length < need || !every(filled, (s) => s !== null)) return null;
  return judge(boat, step.law, map(filled, (s) => parseEl(s ?? "0")), step);
}

/** A witness is accepted when it hits: it breaks the law, or it is the asked member. */
export const accepted = ({ status }: Outcome) => status === "hit";

/** The stamp an accepted witness gives. */
export const witnessStamp = ({ law }: Step): Stamp => (isConstructive(law) ? "ok" : "fail");

/** The stamp an accepted reason gives. */
export const cardStamp = ({ fail }: Card): Stamp => (fail ? "fail" : "ok");

export interface Tally {
  wrongWitness: number;
  wrongReason: number;
  looks: number;
}

export const blemishOf = ({ wrongWitness, wrongReason, looks }: Tally, freeLooks: number) => 2 * (wrongWitness + wrongReason) + Math.max(0, looks - freeLooks);

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
