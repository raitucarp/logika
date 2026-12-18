import React from "react";
import { GiTreasureMap, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { button, heading, pill, text } from "@/components/ui/recipes";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { HeroParallax } from "./HeroParallax";
import { homeHero as s } from "./HomeHero.styles";

/** The home page's opening: the question, two ways in, and the whole archipelago of logic behind it. */
const { heroBadge, heroTitlePrefix, heroTitleHighlight, heroTitleSuffix, heroLead, primaryCta, secondaryCta } =
  pagesCopy.home;
const BADGE_CLASS_NAME = cn(pill({ tone: "primary", size: "lg" }), "gap-2");
const PRIMARY_CTA_CLASS_NAME = button({ variant: "hero", size: "lg" });
const SECONDARY_CTA_CLASS_NAME = button({ variant: "outline", size: "lg" });

export function HomeHero() {
  const [firstSection] = getLiveSections();
  const firstLandingUrl = getSectionUrl(firstSection, "landing");
  return (
    <section className={s.section()}>
      <div className={s.grid()}>
        <div className={s.copy()}>
          <span className={BADGE_CLASS_NAME}>
            <GiSparkles className="h-3.5 w-3.5" /> {heroBadge}
          </span>
          <h1 className={heading({ level: "hero" })}>
            {heroTitlePrefix} <span className="gradient-ink-text">{heroTitleHighlight}</span>
            {heroTitleSuffix}
          </h1>
          <p className={text({ size: "lead" })}>{heroLead}</p>
          <div className={s.ctas()}>
            <AppLink href={firstLandingUrl} className={PRIMARY_CTA_CLASS_NAME}>
              {primaryCta} <PiArrowRightBold className="h-4 w-4" />
            </AppLink>
            <AppLink href="/peta/" className={SECONDARY_CTA_CLASS_NAME}>
              <GiTreasureMap className="h-4 w-4 text-secondary" /> {secondaryCta}
            </AppLink>
          </div>
        </div>
      </div>
      <HeroParallax />
    </section>
  );
}
