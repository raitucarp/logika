import { describe, expect, it } from "vitest";
import { canon, extensionOf, isNumeral, mismatch, sameSet } from "@/components/games/dermaga/rules";

const FRUITS_AND_SPICES = ["belimbing", "bunga-lawang", "manggis", "rambutan", "mangga", "kunyit", "pala", "lada"];

describe("canonical form of a set", () => {
  it("keeps each element once and sorts the words", () => {
    expect(canon(["pala", "cengkih", "pala"])).toEqual(["cengkih", "pala"]);
  });

  it("puts numbers first, in numeric rather than written order", () => {
    expect(canon(["10", "pala", "2", "-3", "2"])).toEqual(["-3", "2", "10", "pala"]);
  });

  it("gives the empty set for an empty crate", () => {
    expect(canon([])).toEqual([]);
  });

  it("reads only whole numbers as numerals", () => {
    expect(isNumeral("28")).toBe(true);
    expect(isNumeral("-4")).toBe(true);
    expect(isNumeral("2.5")).toBe(false);
    expect(isNumeral("pala")).toBe(false);
  });
});

describe("extensionality", () => {
  it("ignores order and repetition", () => {
    expect(sameSet(["pala", "pala", "cengkih"], ["cengkih", "pala"])).toBe(true);
    expect(sameSet(["lada", "kunyit", "kayumanis", "kunyit"], ["kunyit", "kayumanis", "lada"])).toBe(true);
  });

  it("checks both directions", () => {
    expect(sameSet(["pala"], ["pala", "cengkih"])).toBe(false);
    expect(sameSet(["pala", "cengkih", "lada"], ["pala", "cengkih"])).toBe(false);
  });

  it("has only one empty set", () => {
    expect(sameSet([], [])).toBe(true);
    expect(sameSet([], ["pala"])).toBe(false);
  });
});

describe("the set a sign picks out", () => {
  it("reads a roster sign as its canonical roster", () => {
    expect(extensionOf({ items: ["lada", "kayumanis", "lada"] }, [])).toEqual(["kayumanis", "lada"]);
  });

  it("reads a sign with neither roster nor property as the empty set", () => {
    expect(extensionOf({}, FRUITS_AND_SPICES)).toEqual([]);
  });

  it("keeps the universe's items that carry every tag", () => {
    expect(extensionOf({ where: { tags: ["bintang"] } }, FRUITS_AND_SPICES)).toEqual(["belimbing", "bunga-lawang"]);
    expect(extensionOf({ where: { tags: ["buah", "kuning"] } }, FRUITS_AND_SPICES)).toEqual(["belimbing", "mangga"]);
    expect(extensionOf({ where: { tags: ["buah", "rempah"] } }, FRUITS_AND_SPICES)).toEqual([]);
  });

  it("chooses only from the level's universe", () => {
    expect(extensionOf({ where: { tags: ["bintang"] } }, ["belimbing", "pala"])).toEqual(["belimbing"]);
  });

  it("reads an empty list of tags as the whole universe", () => {
    expect(extensionOf({ where: {} }, ["pala", "lada"])).toEqual(["lada", "pala"]);
  });

  it("lists the whole numbers with a number property, as numerals", () => {
    expect(extensionOf({ where: { number: "sempurna", min: 0, max: 10 } }, [])).toEqual(["6"]);
    expect(extensionOf({ where: { number: "genap", min: 1, max: 9 } }, [])).toEqual(["2", "4", "6", "8"]);
    expect(extensionOf({ where: { number: "sempurna", min: 1, max: 4 } }, [])).toEqual([]);
  });

  it("reads missing number bounds as 0", () => {
    expect(extensionOf({ where: { number: "semua" } }, [])).toEqual(["0"]);
    expect(extensionOf({ where: { number: "semua", max: 2 } }, [])).toEqual(["0", "1", "2"]);
  });
});

describe("why two sets differ", () => {
  it("names an element the crate has but the set lacks", () => {
    expect(mismatch(["pala", "cengkih", "lada"], ["cengkih", "pala"])).toEqual({ kind: "extra", item: "lada" });
  });

  it("names an element the set has but the crate lacks", () => {
    expect(mismatch(["pala"], ["cengkih", "pala"])).toEqual({ kind: "missing", item: "cengkih" });
  });

  it("prefers the extra element when both sides have one", () => {
    expect(mismatch(["pala", "lada"], ["cengkih", "pala"])).toEqual({ kind: "extra", item: "lada" });
  });

  it("names the first extra element in canonical order, not in the order written", () => {
    expect(mismatch(["pala", "6", "lada"], ["pala"])).toEqual({ kind: "extra", item: "6" });
  });

  it("names nothing for equal sets", () => {
    expect(mismatch(["pala", "pala"], ["pala"])).toEqual({ kind: "missing", item: "" });
  });
});
