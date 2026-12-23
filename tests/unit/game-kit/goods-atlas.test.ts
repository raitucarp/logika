import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compact, flatMap, keys, map, startsWith, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { GOOD_CELLS, ICON_SHEET, PENDING, PROPERTY_CELLS, type AtlasEntry } from "@/components/game-kit/goods/atlas";

interface WhereLike {
  readonly tags?: readonly string[];
  readonly number?: string;
}

interface DepotLike {
  readonly where?: WhereLike;
}

interface LevelData {
  readonly specification?: { readonly depots?: readonly DepotLike[] };
}

interface GameData {
  readonly labels?: Readonly<Record<string, string>>;
  readonly levels?: readonly LevelData[];
}

const GAMES = join(process.cwd(), "src", "data", "games");
const ITEM_PREFIX = "item-";
const isGameFile = (name: string) => name.endsWith(".json") && name !== "palette.json";
const readGame = (name: string): GameData => JSON.parse(readFileSync(join(GAMES, name), "utf8"));
const games = map(readdirSync(GAMES).filter(isGameFile), readGame);

const isItemLabel = (key: string) => startsWith(key, ITEM_PREFIX);
const idOf = (key: string) => key.slice(ITEM_PREFIX.length);
const goodsOf = ({ labels = {} }: GameData) => map(keys(labels).filter(isItemLabel), idOf);
const propertiesOfDepot = ({ where }: DepotLike) => compact([...(where?.tags ?? []), where?.number]);
const propertiesOfLevel = ({ specification }: LevelData) => flatMap(specification?.depots ?? [], propertiesOfDepot);
const propertiesOfGame = ({ levels = [] }: GameData) => flatMap(levels, propertiesOfLevel);

const goods = uniq(flatMap(games, goodsOf));
const properties = uniq(flatMap(games, propertiesOfGame));
const isUnlistedGood = (id: string) => !(id in GOOD_CELLS);
const isUnlistedProperty = (id: string) => !(id in PROPERTY_CELLS);
const isOnTheGrid = (entry: AtlasEntry) =>
  entry === PENDING ||
  (entry.row >= 0 && entry.row < ICON_SHEET.rows && entry.column >= 0 && entry.column < ICON_SHEET.columns);

describe("goods icon atlas", () => {
  it("lists every good of every game, painted or pending", () => {
    expect(goods.length).toBeGreaterThan(0);
    expect(goods.filter(isUnlistedGood)).toEqual([]);
  });

  it("lists every property a set-builder sign asks about", () => {
    expect(properties.filter(isUnlistedProperty)).toEqual([]);
  });

  it("places every painted cell on the 8 × 8 grid", () => {
    const entries = [...Object.values(GOOD_CELLS), ...Object.values(PROPERTY_CELLS)];
    expect(entries.every(isOnTheGrid)).toBe(true);
  });
});
