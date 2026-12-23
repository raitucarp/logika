import { map } from "lodash-es";
import { describe, expect, it } from "vitest";
import { activeDepots, equalDepots, hostOf, praiseKey, twinsLeft } from "@/components/games/dermaga/rules";
import { depotOf } from "./harbour-fixture";

const UNIVERSE = ["belimbing", "bunga-lawang", "mangga", "kunyit", "pala", "cengkih", "manggis"];
const STAR_ROSTER = depotOf({ items: ["belimbing", "bunga-lawang"] }, 0, UNIVERSE);
const STAR_BUILDER = depotOf({ sign: "{x | x berbentuk bintang}", where: { tags: ["bintang"] } }, 1, UNIVERSE);
const EMPTY_ROSTER = depotOf({ items: [] }, 2, UNIVERSE);
const FRUIT_SPICE_BUILDER = depotOf(
  { sign: "{x | x buah dan x rempah}", where: { tags: ["buah", "rempah"] } },
  3,
  UNIVERSE
);
const SPICE_ROSTER = depotOf({ items: ["pala", "cengkih"] }, 4, UNIVERSE);
const HARBOUR = [STAR_ROSTER, STAR_BUILDER, EMPTY_ROSTER, FRUIT_SPICE_BUILDER, SPICE_ROSTER];

const joinedHarbour = () => [
  STAR_ROSTER,
  { ...STAR_BUILDER, host: 0 },
  EMPTY_ROSTER,
  { ...FRUIT_SPICE_BUILDER, host: 2 },
  SPICE_ROSTER,
];

describe("joined warehouses", () => {
  it("leaves a warehouse that was never joined as its own host", () => {
    expect(hostOf(HARBOUR, 3)).toBe(3);
  });

  it("follows a chain of joins to the warehouse that holds the set now", () => {
    const chain = [depotOf({ items: [] }, 0), depotOf({ items: [] }, 1, [], 0), depotOf({ items: [] }, 2, [], 1)];
    expect(hostOf(chain, 2)).toBe(0);
  });

  it("keeps only the hosts active", () => {
    expect(map(activeDepots(HARBOUR), "index")).toEqual([0, 1, 2, 3, 4]);
    expect(map(activeDepots(joinedHarbour()), "index")).toEqual([0, 2, 4]);
  });

  it("counts the joins still needed", () => {
    expect(twinsLeft(HARBOUR)).toBe(2);
    expect(twinsLeft(joinedHarbour())).toBe(0);
    expect(twinsLeft([STAR_ROSTER, SPICE_ROSTER])).toBe(0);
  });

  it("counts three warehouses with one set as two joins", () => {
    const fruitSpice = FRUIT_SPICE_BUILDER.specification;
    const triplets = [depotOf({ items: [] }, 0), depotOf(fruitSpice, 1, UNIVERSE), depotOf({ items: [] }, 2)];
    expect(twinsLeft(triplets)).toBe(2);
  });
});

describe("where a crate belongs", () => {
  it("finds every active warehouse holding the crate's set", () => {
    expect(map(equalDepots(HARBOUR, ["bunga-lawang", "belimbing", "belimbing"]), "index")).toEqual([0, 1]);
    expect(map(equalDepots(joinedHarbour(), ["bunga-lawang", "belimbing"]), "index")).toEqual([0]);
  });

  it("sends every empty crate to the one empty set", () => {
    expect(map(equalDepots(joinedHarbour(), []), "index")).toEqual([2]);
  });

  it("finds none for a look-alike", () => {
    expect(equalDepots(HARBOUR, ["pala"])).toEqual([]);
  });
});

describe("praise for a correct delivery", () => {
  it("names the empty set first", () => {
    expect(praiseKey([], FRUIT_SPICE_BUILDER)).toBe("okEmpty");
  });

  it("names repetition before the sign's kind", () => {
    expect(praiseKey(["belimbing", "belimbing", "bunga-lawang"], STAR_BUILDER)).toBe("okRepeat");
  });

  it("names a set-builder sign", () => {
    expect(praiseKey(["bunga-lawang", "belimbing"], STAR_BUILDER)).toBe("okBuilder");
  });

  it("tells a roster written in the same order from one in another order", () => {
    expect(praiseKey(["pala", "cengkih"], SPICE_ROSTER)).toBe("okPlain");
    expect(praiseKey(["cengkih", "pala"], SPICE_ROSTER)).toBe("okOrder");
  });
});
