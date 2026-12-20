import { constant, every, map } from "lodash-es";
import { match } from "ts-pattern";
import { judge } from "./laws";
import { isConstructive, SLOT_KEYS, type Outcome } from "./law-keys";
import { parseElement } from "./number-system";
import type { BoatSpecification, Card, Step } from "./types";

/**
 * Pure rules of the inspection. A check is settled by a witness that breaks
 * the law (the boat fails it), by the asked member in a cut step, or by a
 * reason plank Haruna accepts. Stars come from blemishes: every wrong
 * witness or wrong reason counts twice, every calculation beyond the free
 * ones once.
 */

/** What a check ends with: the boat passes it (✓) or fails it (✗). */
export type Stamp = "ok" | "fail";

const hasSlot = (slot: string | null) => slot !== null;
const parseSlot = (slot: string | null) => parseElement(slot ?? "0");

/** Test the filled slots exactly (null while a slot is empty). */
export function testSlots(boat: BoatSpecification, step: Step, slots: (string | null)[]): Outcome | null {
  const need = SLOT_KEYS[step.law].length;
  const filled = slots.slice(0, need);
  if (need === 0 || filled.length < need || !every(filled, hasSlot)) return null;
  return judge(boat, step.law, map(filled, parseSlot), step);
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

export const blemishOf = ({ wrongWitness, wrongReason, looks }: Tally, freeLooks: number) =>
  2 * (wrongWitness + wrongReason) + Math.max(0, looks - freeLooks);

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
