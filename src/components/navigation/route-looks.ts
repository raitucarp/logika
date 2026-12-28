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
import type { MaskIconName } from "@/components/ui/MaskIcon";
import { SITE_ROUTES } from "@/data/routes";

export type RouteTone = "primary" | "secondary" | "gold" | "muted";

export interface RouteLook {
  readonly icon: IconType;
  /** The same icon as a CSS mask, which RouteIcon draws: links to site pages repeat on every page. */
  readonly mask: MaskIconName;
  readonly tone: RouteTone;
}

const ROUTE_LOOKS: Readonly<Record<string, RouteLook>> = {
  [SITE_ROUTES.home]: { icon: GiHouse, mask: "house", tone: "primary" },
  [SITE_ROUTES.map]: { icon: GiTreasureMap, mask: "treasure-map", tone: "primary" },
  [SITE_ROUTES.catalog]: { icon: GiCompass, mask: "compass", tone: "secondary" },
  [SITE_ROUTES.glossary]: { icon: GiSpellBook, mask: "spell-book", tone: "gold" },
  [SITE_ROUTES.profile]: { icon: GiTreeGrowth, mask: "tree-growth", tone: "secondary" },
  [SITE_ROUTES.review]: { icon: GiCardRandom, mask: "card-random", tone: "gold" },
  [SITE_ROUTES.about]: { icon: GiInfo, mask: "info", tone: "primary" },
  [SITE_ROUTES.help]: { icon: GiLifeBuoy, mask: "life-buoy", tone: "primary" },
  [SITE_ROUTES.privacy]: { icon: GiPadlock, mask: "padlock", tone: "muted" },
  [SITE_ROUTES.terms]: { icon: GiScrollUnfurled, mask: "scroll-unfurled", tone: "muted" },
  [SITE_ROUTES.licences]: { icon: GiBookshelf, mask: "bookshelf", tone: "muted" },
  [SITE_ROUTES.releaseNotes]: { icon: GiQuillInk, mask: "quill-ink", tone: "muted" },
};

/** Any other address is a page of the book: a part, a chapter, a topic or one of its formats. */
const BOOK_PAGE_LOOK: RouteLook = { icon: GiOpenBook, mask: "open-book", tone: "secondary" };

export const routeLookOf = (href: string): RouteLook => get(ROUTE_LOOKS, [href], BOOK_PAGE_LOOK);
