/** The generated world geometry joined with the catalogue: one entry per realm, plus routes and seas. */
import { flatMap, keyBy, uniq, filter, map, find, split, sortBy, sumBy } from "lodash-es";
import { getSectionFormats, OPENLOGIC_PARTS, type PartNode, type SectionNode } from "@/data/catalog";
import worldMap from "@/data/catalog/world-map.json";
import worldSpecification from "@/data/catalog/world.json";
import type { ChapterNode } from "@/data/catalog/types";

interface HasPartInput {
  id: string;
}

interface Province {
  id: string;
  x: number;
  y: number;
  icon: string;
  pathData: string;
}

export const WORLD = { width: worldMap.width, height: worldMap.height } as const;
/** A tiny copy of the terrain, inlined, so the land shows at once while the full picture loads. */
export const WORLD_PLACEHOLDER = worldMap.placeholder;

export interface Realm {
  id: string;
  x: number;
  y: number;
  pathData: string;
  icon: string;
  live: boolean;
  part: PartNode;
}

export interface Route {
  from: string;
  to: string;
  pathData: string;
  sea: boolean;
}

const partsById = keyBy(OPENLOGIC_PARTS, "id");

const hasPart = ({ id }: HasPartInput) => Boolean(partsById[id]);
const createRealm = (province: Province) => {
  const part = partsById[province.id];
  return { ...province, part, live: part.status === "live" };
};

export const REALMS: Realm[] = map(filter(worldMap.provinces, hasPart), createRealm);

export const REALMS_BY_ID = keyBy(REALMS, "id");
export const ROUTES: Route[] = worldMap.routes;
export const SEAS: { name: string; x: number; y: number }[] = worldSpecification.seas;

const checkLive = ({ live: isLive }: Realm) => isLive;

/** Where the camera opens: the first open realm. */
export const FIRST_REALM = find(REALMS, checkLive) ?? REALMS[0];

const readSections = ({ sections }: ChapterNode) => sections;

export const liveSectionsOf = ({ chapters }: PartNode): SectionNode[] => {
  const isLiveForLiveSectionsOf = ({ status }: SectionNode) => status === "live";
  return filter(flatMap(chapters, readSections), isLiveForLiveSectionsOf);
};

/** Share of all formats finished across a realm's open topics, from 0 to 1. */
export const realmProgress = (part: PartNode, completedKeys: readonly string[]) => {
  const liveSections = liveSectionsOf(part);
  const readId = ({ id }: SectionNode) => id;
  const liveSectionIds = new Set(map(liveSections, readId));
  const countOfferedFormats = (section: SectionNode) => getSectionFormats(section).length;
  const formatTotal = sumBy(liveSections, countOfferedFormats);
  const isInLiveSectionIds = (completionKey: string) => liveSectionIds.has(split(completionKey, ":")[0]);
  const doneCount = filter(completedKeys, isInLiveSectionIds).length;
  return formatTotal ? Math.min(1, doneCount / formatTotal) : 0;
};

/** The realm at the other end of a route from this one, if the route touches it. */
const otherEndsOf = ({ from, to }: Route, id: string): string[] => {
  if (from === id) return [to];
  if (to === id) return [from];
  return [];
};

/** Open realms first, then by the stage of the book each belongs to. */
const closedLast = ({ live: isLive }: Realm) => Number(!isLive);
const stageOrder = ({ part: { order } }: Realm) => order;
const OPEN_FIRST_THEN_STAGE = [closedLast, stageOrder];

const createNeighbour = (neighbourId: string) => REALMS_BY_ID[neighbourId];

/** Realms one route away, open ones first. */
export const neighboursOf = (id: string): Realm[] => {
  const readOtherEnds = (route: Route) => otherEndsOf(route, id);
  return sortBy(filter(map(uniq(flatMap(ROUTES, readOtherEnds)), createNeighbour), Boolean), OPEN_FIRST_THEN_STAGE);
};
