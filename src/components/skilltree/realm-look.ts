/** The landmark icon and emblem picture of each realm, shared by the tree's nodes and its outer ring. */
import { fromPairs } from "lodash-es";
import type { IconType } from "react-icons";
import worldSpec from "@/data/catalog/world.json";
import { realmIcon } from "@/components/map/realm-icons";
import { catalogPartOf } from "@/lib/curriculum/graph";

const ICON_BY_PART: Record<string, string> = fromPairs(worldSpec.realms.map((r) => [r.id, r.icon]));

/** The realm's landmark, by OpenLogic part id. */
export const partIcon = (olPart: string): IconType => realmIcon(ICON_BY_PART[catalogPartOf(olPart)?.id ?? ""] ?? "");

/** The realm's badge picture, which doubles as its emblem on the tree. */
export const partEmblem = (olPart: string) => `/images/badges/wilayah-${olPart}.webp`;
