import type { Pair } from "./types";

interface WhenUtuhInput {
  wholeNumber: number;
}

/** Zero without a sign (−0 would print as "0" anyway, but keeps keys honest). */
export const z = (number: number) => number || 0;

export const whenUtuh = ({ wholeNumber }: WhenUtuhInput): Pair => [wholeNumber, 1];
