import React from "react";
import { GiTreasureMap, GiTrophyCup, GiCompass, GiOpenBook } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { button, container, coverImage, heading, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { homePortal as s } from "./HomePortalCards.styles";

const { portal } = pagesCopy.home;
const SECTION_CLASS_NAME = container({ className: "pb-16" });
const MAP_CARD_CLASS_NAME = surface({ interactive: true, clip: true, className: s.mapCard() });
const MAP_IMAGE_CLASS_NAME = coverImage({ className: "absolute inset-0" });
const MAP_HEADING_CLASS_NAME = heading({ level: "title", className: "text-white" });
const PROGRESS_CARD_CLASS_NAME = surface({ ambient: true, padding: "lg", className: s.progressCard() });
const PROFILE_CTA_CLASS_NAME = cn(button({ variant: "secondary", size: "mdPadded" }), s.profileCta());
const CATALOG_CTA_CLASS_NAME = button({ variant: "outline", size: "mdPadded" });

/** Two doors below the topics: the adventure map, and the reader's own progress and the full catalog. */
export function HomePortalCards() {
  return (
    <section className={SECTION_CLASS_NAME}>
      <div className={s.grid()}>
        <AppLink href="/peta/" className={MAP_CARD_CLASS_NAME}>
          <img src={portal.mapImage} alt={portal.mapImageAlt} className={MAP_IMAGE_CLASS_NAME} />
          <div className={s.mapScrim()} />
          <div className={s.mapBody()}>
            <span className={s.mapBadge()}>
              <GiTreasureMap className="h-3.5 w-3.5" /> {portal.mapBadge}
            </span>
            <h2 className={MAP_HEADING_CLASS_NAME}>{portal.mapHeading}</h2>
            <p className="max-w-lg text-sm text-white/95">{portal.mapDescription}</p>
            <span className={s.mapCta()}>
              {portal.mapCta} <PiArrowRightBold className="h-4 w-4" />
            </span>
          </div>
        </AppLink>

        <div className={PROGRESS_CARD_CLASS_NAME}>
          <div className="space-y-3">
            <span className={s.progressBadge()}>
              <GiTrophyCup className="h-4 w-4" /> {portal.progressBadge}
            </span>
            <h2 className={heading({ level: "title" })}>{portal.progressHeading}</h2>
            <p className={text()}>{portal.progressDescription}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AppLink href="/profil/" className={PROFILE_CTA_CLASS_NAME}>
              <GiCompass className="h-4 w-4" /> {portal.profileCta}
            </AppLink>
            <AppLink href="/jelajah/" className={CATALOG_CTA_CLASS_NAME}>
              <GiOpenBook className="h-4 w-4" /> {portal.catalogCta}
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
