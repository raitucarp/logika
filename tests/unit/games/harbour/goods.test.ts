import { compact, flatMap, keys, map, startsWith, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { goodModelOf } from "@/components/game-kit/goods/good-catalogue";
import { GOOD_ICONS } from "@/components/game-kit/goods/good-icons";
import { PROPERTY_ICONS } from "@/components/game-kit/goods/property-icons";
import type { DepotSpecification } from "@/components/games/dermaga/types";
import { isHarbourSpecification } from "@/components/games/harbour/play/harbour-guards";
import game from "@/data/games/ekstensionalitas.json";

interface LevelLike {
  readonly specification: unknown;
}

const ITEM_PREFIX = "item-";
const isItemLabel = (key: string) => startsWith(key, ITEM_PREFIX);
const idOf = (key: string) => key.slice(ITEM_PREFIX.length);
const goods = map(keys(game.labels).filter(isItemLabel), idOf);

const propertiesOfDepot = ({ where }: DepotSpecification) => compact([...(where?.tags ?? []), where?.number]);
const propertiesOfLevel = ({ specification }: LevelLike) =>
  isHarbourSpecification(specification) ? flatMap(specification.depots, propertiesOfDepot) : [];
const properties = uniq(flatMap(game.levels, propertiesOfLevel));

const partCountOf = (item: string) => goodModelOf(item).parts.length;
const hasNoIcon = (item: string) => !GOOD_ICONS[item];
const isPlain = (item: string) => partCountOf(item) < 2;
const hasNoEmblem = (property: string) => !PROPERTY_ICONS[property];

describe("goods catalogue", () => {
  it("has a picture for every good the harbour trades in", () => {
    expect(goods.length).toBeGreaterThan(0);
    expect(goods.filter(hasNoIcon)).toEqual([]);
  });

  it("builds every good from more than one part, so none is the plain fallback bundle", () => {
    expect(goods.filter(isPlain)).toEqual([]);
  });

  it("writes numbers as ink strokes on a paper tile", () => {
    expect(partCountOf("12")).toBe(2);
  });

  it("has an emblem for every property a set-builder sign asks about", () => {
    expect(properties.length).toBeGreaterThan(0);
    expect(properties.filter(hasNoEmblem)).toEqual([]);
  });
});
