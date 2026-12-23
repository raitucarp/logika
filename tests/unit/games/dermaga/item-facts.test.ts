import { filter, keys } from "lodash-es";
import { describe, expect, it } from "vitest";
import { ITEM_TAGS, hasTags, numbersWith, passesNumberTest } from "@/components/games/dermaga/facts";
import { LABELS } from "./harbour-fixture";

const ITEMS = keys(ITEM_TAGS);
const hasStarShape = (item: string) => hasTags(item, ["bintang"]);
const isFruit = (item: string) => hasTags(item, ["buah"]);
const isSpice = (item: string) => hasTags(item, ["rempah"]);
const isFruitAndSpice = (item: string) => hasTags(item, ["buah", "rempah"]);
const hasLabel = (item: string) => LABELS[`item-${item}`] !== undefined;

describe("visible facts about the harbour items", () => {
  it("knows all ten items, each with a label for the screen", () => {
    expect(ITEMS).toHaveLength(10);
    expect(filter(ITEMS, hasLabel)).toEqual(ITEMS);
  });

  it("makes every item either a fruit or a spice, never both", () => {
    expect(filter(ITEMS, isFruit)).toHaveLength(4);
    expect(filter(ITEMS, isSpice)).toHaveLength(6);
    expect(filter(ITEMS, isFruitAndSpice)).toEqual([]);
  });

  it("needs every listed tag to hold", () => {
    expect(filter(ITEMS, hasStarShape)).toEqual(["bunga-lawang", "belimbing"]);
    expect(hasTags("pala", ["rempah", "bulat"])).toBe(true);
    expect(hasTags("pala", ["rempah", "hitam"])).toBe(false);
  });

  it("holds every tag of an empty list, and none for an unknown item", () => {
    expect(hasTags("pala", [])).toBe(true);
    expect(hasTags("jahe", ["rempah"])).toBe(false);
    expect(hasTags("jahe", [])).toBe(true);
  });
});

describe("number properties", () => {
  it("finds the perfect numbers 6, 28 and 496 and nothing else below 500", () => {
    expect(numbersWith("sempurna", 0, 500)).toEqual([6, 28, 496]);
  });

  it("does not count 0 or 1 as perfect", () => {
    expect(passesNumberTest("sempurna", 0)).toBe(false);
    expect(passesNumberTest("sempurna", 1)).toBe(false);
  });

  it("tells even from odd, negative numbers included", () => {
    expect(numbersWith("genap", -2, 4)).toEqual([-2, 0, 2, 4]);
    expect(numbersWith("ganjil", -3, 3)).toEqual([-3, -1, 1, 3]);
  });

  it("finds the primes, leaving out 0, 1 and negative numbers", () => {
    expect(numbersWith("prima", -5, 30)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });

  it("keeps every whole number for the property that always holds, bounds included", () => {
    expect(numbersWith("semua", 1, 3)).toEqual([1, 2, 3]);
  });

  it("finds nothing in an empty range", () => {
    expect(numbersWith("semua", 4, 3)).toEqual([]);
  });
});
