import { describe, expect, it } from "vitest";
import { fill, formatTime, nameOf, rosterText, signOf, starsFor } from "@/components/games/dermaga/rules";
import { LABELS } from "./harbour-fixture";

describe("item names and roster notation", () => {
  it("names an item by its label, or by its key when it has none", () => {
    expect(nameOf(LABELS)("kayumanis")).toBe("kayu manis");
    expect(nameOf(LABELS)("28")).toBe("28");
  });

  it("writes a crate as it was packed, order and repeats kept", () => {
    expect(rosterText(["pala", "kayumanis", "pala"], LABELS, LABELS.emptyCrate)).toBe("{pala, kayu manis, pala}");
  });

  it("writes the given word for an empty crate or set", () => {
    expect(rosterText([], LABELS, LABELS.emptyCrate)).toBe("{ }");
    expect(rosterText([], LABELS, LABELS.emptySet)).toBe("∅");
  });

  it("shows a set-builder sign as written and a roster sign as a roster", () => {
    expect(signOf({ sign: "{x | x bulat}", where: { tags: ["bulat"] } }, LABELS)).toBe("{x | x bulat}");
    expect(signOf({ items: ["bunga-lawang", "lada"] }, LABELS)).toBe("{bunga lawang, lada}");
    expect(signOf({ items: [] }, LABELS)).toBe("∅");
    expect(signOf({}, LABELS)).toBe("∅");
  });
});

describe("message templates", () => {
  it("fills every placeholder, each as often as it appears", () => {
    expect(fill("%a% = %b%, %a%!", { a: "{6}", b: 6 })).toBe("{6} = 6, {6}!");
  });

  it("leaves unknown placeholders and plain text alone", () => {
    expect(fill("Gudang %n%: %sign%", { n: 2 })).toBe("Gudang 2: %sign%");
    expect(fill("100% benar", {})).toBe("100% benar");
  });

  it("fills the win note from the level data", () => {
    expect(fill(LABELS.winNote, { m: 1, t: formatTime(75) })).toBe("Kesalahan: 1 · Waktu: 1:15");
  });
});

describe("stars and time", () => {
  it("gives three stars for a clean run within par time, par itself included", () => {
    expect(starsFor(0, 59, 60)).toBe(3);
    expect(starsFor(0, 60, 60)).toBe(3);
  });

  it("takes one star for each mistake, at most two", () => {
    expect(starsFor(1, 10, 60)).toBe(2);
    expect(starsFor(2, 10, 60)).toBe(1);
    expect(starsFor(9, 10, 60)).toBe(1);
  });

  it("takes one star for a slow finish, never going below one", () => {
    expect(starsFor(0, 60.5, 60)).toBe(2);
    expect(starsFor(1, 61, 60)).toBe(1);
    expect(starsFor(2, 999, 60)).toBe(1);
  });

  it("writes minutes and zero-padded whole seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(9.99)).toBe("0:09");
    expect(formatTime(59.5)).toBe("0:59");
    expect(formatTime(60)).toBe("1:00");
    expect(formatTime(605)).toBe("10:05");
  });
});
