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
  .filter((p) => partsById[p.id])
  .map((p) => ({ ...p, part: partsById[p.id], live: partsById[p.id].status === "live" }));

export const REALMS_BY_ID = keyBy(REALMS, "id");
export const ROUTES: Route[] = worldMap.routes;
export const SEAS: { name: string; x: number; y: number }[] = worldSpec.seas;

/** Where the camera opens: the first open realm. */
export const FIRST_REALM = REALMS.find((r) => r.live) ?? REALMS[0];

export const liveSectionsOf = (part: PartNode): SectionNode[] =>
  flatMap(part.chapters, (c) => c.sections).filter((s) => s.status === "live");

/** Share of all formats finished across a realm's open topics, from 0 to 1. */
export const realmProgress = (part: PartNode, completedKeys: readonly string[]) => {
  const ids = new Set(liveSectionsOf(part).map((s) => s.id));
  const total = ids.size * FORMAT_SEQUENCE.length;
  const done = completedKeys.filter((k) => ids.has(k.split(":")[0])).length;
  return total ? Math.min(1, done / total) : 0;
};

/** Realms one route away, open ones first. */
export const neighboursOf = (id: string): Realm[] =>
  uniq(ROUTES.flatMap((r) => (r.from === id ? [r.to] : r.to === id ? [r.from] : [])))
    .map((rid) => REALMS_BY_ID[rid])
    .filter(Boolean)
    .sort((a, b) => Number(b.live) - Number(a.live) || a.part.order - b.part.order);
