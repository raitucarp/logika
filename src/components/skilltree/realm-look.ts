/** The landmark icon and emblem picture of each realm, shared by the tree's nodes and its outer ring. */
import { fromPairs } from "lodash-es";
import type { IconType } from "react-icons";
import worldSpecification from "@/data/catalog/world.json";
import { realmIcon } from "@/components/map/realm-icons";
import { catalogPartOf } from "@/lib/curriculum/graph";

interface CreateIconEntryInput {
  id: string;
  icon: string;
}

const createIconEntry = ({ id, icon }: CreateIconEntryInput): [string, string] => [id, icon];

const ICON_BY_PART: Record<string, string> = fromPairs(worldSpecification.realms.map(createIconEntry));

/** The realm's landmark, by OpenLogic part id; an unknown part gets the default landmark. */
export const partIcon = (openLogicPart: string): IconType => {
  const catalogPartId = catalogPartOf(openLogicPart)?.id ?? "";
  const iconName = ICON_BY_PART[catalogPartId] ?? "";
  return realmIcon(iconName);
};

/** The realm's badge picture, which doubles as its emblem on the tree; named after the realm's catalogue slug. */
export const partEmblem = (openLogicPart: string) =>
  `/images/badges/wilayah-${catalogPartOf(openLogicPart)?.slug}.webp`;
