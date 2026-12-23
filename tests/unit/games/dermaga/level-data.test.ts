import { compact, every, flatMap, flatten, includes, map, range, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { ITEM_TAGS } from "@/components/games/dermaga/facts";
import { equalDepots, isNumeral, praiseKey, sameSet, starsFor, twinsLeft } from "@/components/games/dermaga/rules";
import type { DepotLike } from "@/components/games/dermaga/rules";
import type { DepotSpecification } from "@/components/games/dermaga/types";
import { LABELS, LEVELS, depotsOf, unknownNumberTests, type HarbourLevel } from "./harbour-fixture";

const STAR_COUNTS = [1, 2, 3];

/** Join every warehouse into the first one that holds the same set, as a player clearing all twins would. */
const joinTwins = (depots: readonly DepotLike[]) => {
  const joinIntoFirstTwin = (depot: DepotLike) => {
    const holdsSameSet = ({ set }: DepotLike) => sameSet(set, depot.set);
    return { ...depot, host: depots.findIndex(holdsSameSet) };
  };
  return depots.map(joinIntoFirstTwin);
};

/** How many warehouses each crate of a level could go to, once the twins are joined. */
const homesPerCrate = ({ specification }: HarbourLevel) => {
  const depots = joinTwins(depotsOf(specification));
  const countHomes = (crate: string[]) => equalDepots(depots, crate).length;
  return map(specification.crates, countHomes);
};

/** The praise each crate with a home would earn. */
const praisesOf = ({ specification }: HarbourLevel) => {
  const depots = joinTwins(depotsOf(specification));
  const praiseCrate = (crate: string[]) => {
    const [home] = equalDepots(depots, crate);
    return home && praiseKey(crate, home);
  };
  return compact(map(specification.crates, praiseCrate));
};

/** Stars for every mistake count up to the level's lives, finishing early, on par and late. */
const starsOf = ({ specification: { lives, targetSeconds } }: HarbourLevel) => {
  const finishTimes = [0, targetSeconds, targetSeconds + 1];
  const starsForMistakes = (mistakes: number) => {
    const starsForTime = (time: number) => starsFor(mistakes, time, targetSeconds);
    return map(finishTimes, starsForTime);
  };
  return flatten(map(range(lives + 1), starsForMistakes));
};

/** A number the objective names before `word` ("8 peti", "2 pasang"), if it names one. */
const countBefore = (objective: string, word: string) => {
  const found = new RegExp(`(\\d+) ${word}`).exec(objective);
  return found ? Number(found[1]) : undefined;
};

const isKnownItem = (item: string) => isNumeral(item) || ITEM_TAGS[item] !== undefined;
const isUnknownItem = (item: string) => !isKnownItem(item);
const readCrates = ({ specification }: HarbourLevel) => flatten(specification.crates);
const readUniverse = ({ specification }: HarbourLevel) => specification.universe ?? [];
const readDepots = ({ specification }: HarbourLevel) => specification.depots;
const readId = ({ id }: HarbourLevel) => id;
const hasSignWhenBuilt = ({ where, sign }: DepotSpecification) => !where || Boolean(sign);
const hasManyHomes = (count: number) => count > 1;
const hasNoLine = (key: string) => LABELS[key] === undefined;
const isStarCount = (stars: number) => includes(STAR_COUNTS, stars);

describe("Dermaga Rempah level data", () => {
  it("has ten levels with distinct ids", () => {
    expect(LEVELS).toHaveLength(10);
    expect(uniq(map(LEVELS, readId))).toHaveLength(10);
  });

  it("writes only number tests the game knows", () => {
    expect(unknownNumberTests()).toEqual([]);
  });

  it("packs and offers only items the harbour can show", () => {
    const items = uniq([...flatMap(LEVELS, readCrates), ...flatMap(LEVELS, readUniverse)]);
    expect(items.filter(isUnknownItem)).toEqual([]);
  });

  it("gives every set-builder warehouse its written sign", () => {
    expect(every(flatMap(LEVELS, readDepots), hasSignWhenBuilt)).toBe(true);
  });
});

describe.each(LEVELS)("level $id", (level) => {
  const { specification, objective } = level;
  const depots = depotsOf(specification);

  it("sends every crate to exactly one warehouse, or back to the boat", () => {
    expect(homesPerCrate(level).filter(hasManyHomes)).toEqual([]);
  });

  it("has twins exactly when joining is allowed, and none left once joined", () => {
    expect(twinsLeft(depots) > 0).toBe(Boolean(specification.merge));
    expect(twinsLeft(joinTwins(depots))).toBe(0);
  });

  it("has as many crates and twin pairs as its objective promises", () => {
    expect(countBefore(objective, "peti") ?? specification.crates.length).toBe(specification.crates.length);
    expect(countBefore(objective, "pasang") ?? twinsLeft(depots)).toBe(twinsLeft(depots));
  });

  it("praises every correct delivery with a line the level has", () => {
    expect(praisesOf(level).filter(hasNoLine)).toEqual([]);
  });

  it("gives between one and three stars however the level ends", () => {
    expect(every(starsOf(level), isStarCount)).toBe(true);
  });
});
