import { every, range, sum } from "lodash-es";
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

const properDivisorSum = (n: number) => sum(range(1, n).filter((d) => n % d === 0));

const isPrime = (n: number) => n > 1 && every(range(2, Math.floor(Math.sqrt(n)) + 1), (d) => n % d !== 0);

/** Does the whole number `n` have the property? */
export const passesNumberTest = (test: NumberTest, n: number): boolean =>
  match(test)
    .with("sempurna", () => n > 0 && properDivisorSum(n) === n)
    .with("genap", () => n % 2 === 0)
    .with("ganjil", () => Math.abs(n % 2) === 1)
    .with("prima", () => isPrime(n))
    .with("semua", () => true)
    .exhaustive();

/** Whole numbers between `min` and `max` (inclusive) with the property. */
export const numbersWith = (test: NumberTest, min: number, max: number): number[] =>
  range(min, max + 1).filter((n) => passesNumberTest(test, n));

export const hasTags = (item: string, tags: readonly string[]) =>
  every(tags, (tag) => (ITEM_TAGS[item] ?? []).includes(tag));
