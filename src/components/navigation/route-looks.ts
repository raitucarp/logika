/**
 * The icon every link to a site page carries, wherever it appears: header, phone menu, footer, breadcrumbs. Places
 * and things use Game Icons, drawn in one filled style; one look per address keeps them the same everywhere.
 */
import { get } from "lodash-es";
import type { IconType } from "react-icons";
import {
  GiBookshelf,
  GiCardRandom,
  GiCompass,
  GiHouse,
  GiInfo,
  GiLifeBuoy,
  GiOpenBook,
  GiPadlock,
  GiQuillInk,
  GiScrollUnfurled,
  GiSpellBook,
  GiTreasureMap,
  GiTreeGrowth,
} from "react-icons/gi";
import { SITE_ROUTES } from "@/data/routes";

export type RouteTone = "primary" | "secondary" | "gold" | "muted";

export interface RouteLook {
  readonly icon: IconType;
  readonly tone: RouteTone;
}

const ROUTE_LOOKS: Readonly<Record<string, RouteLook>> = {
  [SITE_ROUTES.home]: { icon: GiHouse, tone: "primary" },
  [SITE_ROUTES.map]: { icon: GiTreasureMap, tone: "primary" },
  [SITE_ROUTES.catalog]: { icon: GiCompass, tone: "secondary" },
  [SITE_ROUTES.glossary]: { icon: GiSpellBook, tone: "gold" },
  [SITE_ROUTES.profile]: { icon: GiTreeGrowth, tone: "secondary" },
  [SITE_ROUTES.review]: { icon: GiCardRandom, tone: "gold" },
  [SITE_ROUTES.about]: { icon: GiInfo, tone: "primary" },
  [SITE_ROUTES.help]: { icon: GiLifeBuoy, tone: "primary" },
  [SITE_ROUTES.privacy]: { icon: GiPadlock, tone: "muted" },
  [SITE_ROUTES.terms]: { icon: GiScrollUnfurled, tone: "muted" },
  [SITE_ROUTES.licences]: { icon: GiBookshelf, tone: "muted" },
  [SITE_ROUTES.releaseNotes]: { icon: GiQuillInk, tone: "muted" },
};

/** Any other address is a page of the book: a part, a chapter, a topic or one of its formats. */
const BOOK_PAGE_LOOK: RouteLook = { icon: GiOpenBook, tone: "secondary" };

export const routeLookOf = (href: string): RouteLook => get(ROUTE_LOOKS, [href], BOOK_PAGE_LOOK);
