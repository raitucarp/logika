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
export function HomeHero() {
  const { home } = pagesCopy;
  const first = getLiveSections()[0];
  return (
    <section className={s.section()}>
      <div className={s.grid()}>
        <div className={s.copy()}>
          <span className={cn(pill({ tone: "primary", size: "lg" }), "gap-2")}>
            <GiSparkles className="h-3.5 w-3.5" /> {home.heroBadge}
          </span>
          <h1 className={heading({ level: "hero" })}>
            {home.heroTitlePrefix} <span className="gradient-ink-text">{home.heroTitleHighlight}</span>
            {home.heroTitleSuffix}
          </h1>
          <p className={text({ size: "lead" })}>{home.heroLead}</p>
          <div className={s.ctas()}>
            <AppLink href={getSectionUrl(first, "landing")} className={button({ variant: "hero", size: "lg" })}>
              {home.primaryCta} <PiArrowRightBold className="h-4 w-4" />
            </AppLink>
            <AppLink href="/peta/" className={button({ variant: "outline", size: "lg" })}>
              <GiTreasureMap className="h-4 w-4 text-secondary" /> {home.secondaryCta}
            </AppLink>
          </div>
        </div>
      </div>
      <HeroParallax />
    </section>
  );
}
