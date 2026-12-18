/** The landmark icon and emblem picture of each realm, shared by the tree's nodes and its outer ring. */
import { fromPairs } from "lodash-es";
import type { IconType } from "react-icons";
import worldSpec from "@/data/catalog/world.json";
import { realmIcon } from "@/components/map/realm-icons";
import { catalogPartOf } from "@/lib/curriculum/graph";

const ICON_BY_PART: Record<string, string> = fromPairs(worldSpec.realms.map(({ id, icon }) => [id, icon]));

/** The realm's landmark, by OpenLogic part id; an unknown part gets the default landmark. */
export const partIcon = (olPart: string): IconType => {
  const catalogPartId = catalogPartOf(olPart)?.id ?? "";
  const iconName = ICON_BY_PART[catalogPartId] ?? "";
  return realmIcon(iconName);
};

/** The realm's badge picture, which doubles as its emblem on the tree. */
export const partEmblem = (olPart: string) => `/images/badges/wilayah-${olPart}.webp`;
