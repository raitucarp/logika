import { constant, every, range, sum } from "lodash-es";
import { match } from "ts-pattern";
import type { NumberTest } from "./types";

/**
 * Visible facts about each harbour item, used to evaluate set-builder signs.
 * Every tag is something the player can see on the token (shape, colour) or
 * common kitchen knowledge (fruit vs. spice).
 */
export const ITEM_TAGS: Record<string, readonly string[]> = {
  pala: ["rempah", "bulat", "cokelat"],
  cengkih: ["rempah", "cokelat"],
  kayumanis: ["rempah", "cokelat"],
  lada: ["rempah", "bulat", "hitam"],
  "bunga-lawang": ["rempah", "bintang", "cokelat"],
  kunyit: ["rempah", "kuning"],
  belimbing: ["buah", "bintang", "kuning"],
  manggis: ["buah", "bulat", "ungu"],
  rambutan: ["buah", "bulat", "merah"],
  mangga: ["buah", "kuning"],
};

const properDivisorSum = (number: number) => {
  const isDivisor = (index: number) => number % index === 0;
  return sum(range(1, number).filter(isDivisor));
};

const isPrime = (number: number) => {
  const isNotZero = (index: number) => number % index !== 0;
  return number > 1 && every(range(2, Math.floor(Math.sqrt(number)) + 1), isNotZero);
};

/** Does the whole number `n` have the property? */
export const passesNumberTest = (test: NumberTest, number: number): boolean => {
  const whenSempurna = () => number > 0 && properDivisorSum(number) === number;
  const whenGanjil = () => Math.abs(number % 2) === 1;
  const whenPrima = () => isPrime(number);
  return match(test)
    .with("sempurna", whenSempurna)
    .with("genap", constant(number % 2 === 0))
    .with("ganjil", whenGanjil)
    .with("prima", whenPrima)
    .with("semua", constant(true))
    .exhaustive();
};

/** Whole numbers between `min` and `max` (inclusive) with the property. */
export const numbersWith = (test: NumberTest, min: number, max: number): number[] => {
  const passesTest = (index: number) => passesNumberTest(test, index);
  return range(min, max + 1).filter(passesTest);
};

export const hasTags = (item: string, tags: readonly string[]) => {
  const isItemTag = (tag: string) => (ITEM_TAGS[item] ?? []).includes(tag);
  return every(tags, isItemTag);
};
