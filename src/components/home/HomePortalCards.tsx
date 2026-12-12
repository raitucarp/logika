import React from "react";
import { GiTreasureMap, GiTrophyCup, GiCompass, GiOpenBook } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { button, container, coverImage, heading, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { homePortal as s } from "./HomePortalCards.styles";

export function HomePortalCards() {
  const { portal } = pagesCopy.home;

  return (
    <section className={container({ className: "pb-16" })}>
      <div className={s.grid()}>
        <AppLink href="/peta/" className={surface({ interactive: true, clip: true, className: s.mapCard() })}>
          <img src={portal.mapImage} alt={portal.mapImageAlt} className={coverImage({ className: "absolute inset-0" })} />
          <div className={s.mapScrim()} />
          <div className={s.mapBody()}>
            <span className={s.mapBadge()}>
              <GiTreasureMap className="h-3.5 w-3.5" /> {portal.mapBadge}
            </span>
            <h2 className={heading({ level: "title", className: "text-white" })}>{portal.mapHeading}</h2>
            <p className="max-w-lg text-sm text-white/95">{portal.mapDescription}</p>
            <span className={s.mapCta()}>
              {portal.mapCta} <PiArrowRightBold className="h-4 w-4" />
            </span>
          </div>
        </AppLink>

        <div className={surface({ ambient: true, padding: "lg", className: s.progressCard() })}>
          <div className="space-y-3">
            <span className={s.progressBadge()}>
              <GiTrophyCup className="h-4 w-4" /> {portal.progressBadge}
            </span>
            <h2 className={heading({ level: "title" })}>{portal.progressHeading}</h2>
            <p className={text()}>{portal.progressDescription}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AppLink href="/profil/" className={cn(button({ variant: "secondary", size: "mdPadded" }), s.profileCta())}>
              <GiCompass className="h-4 w-4" /> {portal.profileCta}
            </AppLink>
            <AppLink href="/jelajah/" className={button({ variant: "outline", size: "mdPadded" })}>
              <GiOpenBook className="h-4 w-4" /> {portal.catalogCta}
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
