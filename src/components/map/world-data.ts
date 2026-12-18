/** The generated world geometry joined with the catalogue: one entry per realm, plus routes and seas. */
import { flatMap, keyBy, uniq } from "lodash-es";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, type PartNode, type SectionNode } from "@/data/catalog";
import worldMap from "@/data/catalog/world-map.json";
import worldSpec from "@/data/catalog/world.json";

export const WORLD = { w: worldMap.width, h: worldMap.height } as const;
/** A tiny copy of the terrain, inlined, so the land shows at once while the full picture loads. */
export const WORLD_PLACEHOLDER = worldMap.placeholder;

export interface Realm {
  id: string;
  x: number;
  y: number;
  d: string;
  icon: string;
  live: boolean;
  part: PartNode;
}

export interface Route {
  from: string;
  to: string;
  d: string;
  sea: boolean;
}

const partsById = keyBy(OPENLOGIC_PARTS, "id");

export const REALMS: Realm[] = worldMap.provinces
  .filter(({ id }) => partsById[id])
  .map((province) => {
    const part = partsById[province.id];
    return { ...province, part, live: part.status === "live" };
  });

export const REALMS_BY_ID = keyBy(REALMS, "id");
export const ROUTES: Route[] = worldMap.routes;
export const SEAS: { name: string; x: number; y: number }[] = worldSpec.seas;

/** Where the camera opens: the first open realm. */
export const FIRST_REALM = REALMS.find(({ live: isLive }) => isLive) ?? REALMS[0];

export const liveSectionsOf = ({ chapters }: PartNode): SectionNode[] =>
  flatMap(chapters, ({ sections }) => sections).filter(({ status }) => status === "live");

/** Share of all formats finished across a realm's open topics, from 0 to 1. */
export const realmProgress = (part: PartNode, completedKeys: readonly string[]) => {
  const liveSectionIds = new Set(liveSectionsOf(part).map(({ id }) => id));
  const formatTotal = liveSectionIds.size * FORMAT_SEQUENCE.length;
  const doneCount = completedKeys.filter((completionKey) => liveSectionIds.has(completionKey.split(":")[0])).length;
  return formatTotal ? Math.min(1, doneCount / formatTotal) : 0;
};

/** The realm at the other end of a route from this one, if the route touches it. */
const otherEndsOf = ({ from, to }: Route, id: string): string[] => {
  if (from === id) return [to];
  if (to === id) return [from];
  return [];
};

const openFirstThenStage = (first: Realm, second: Realm) =>
  Number(second.live) - Number(first.live) || first.part.order - second.part.order;

/** Realms one route away, open ones first. */
export const neighboursOf = (id: string): Realm[] =>
  uniq(ROUTES.flatMap((route) => otherEndsOf(route, id)))
    .map((neighbourId) => REALMS_BY_ID[neighbourId])
    .filter(Boolean)
    .sort(openFirstThenStage);
