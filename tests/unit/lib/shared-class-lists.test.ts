import { describe, expect, it } from "vitest";
import { pickBy } from "lodash-es";
import { classListCountsIn, classListKeyOf } from "../../../eslint/readable-code/class-lists.mjs";
import baseline from "../../../eslint/shared-class-lists-baseline.json";

const isRepeated = (count: number) => count > 1;

describe("repeated Tailwind class lists", () => {
  it("reads the same look in any order, and leaves short pairs and plain words alone", () => {
    expect(classListKeyOf("text-sm flex gap-2")).toBe(classListKeyOf("gap-2 flex text-sm"));
    expect(classListKeyOf("flex gap-2")).toBeUndefined();
    expect(classListKeyOf("Sekarang kamu bisa")).toBeUndefined();
  });

  it("are listed in the baseline exactly as often as the code still repeats them (run scripts/lint/build-class-baseline.mjs)", () => {
    const repeated = pickBy(classListCountsIn("src"), isRepeated);
    expect(repeated).toEqual(baseline);
  });
});
