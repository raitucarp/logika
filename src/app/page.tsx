import React from "react";
import { GiTreasureMap, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HomePortalCards } from "@/components/home/HomePortalCards";
import { AppLink } from "@/components/ui/primitives";
import {
  button,
  cardFooter,
  container,
  coverImage,
  eyebrow,
  heading,
  imageScrim,
  pageShell,
  pill,
  surface,
  text,
} from "@/components/ui/recipes";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { home as s } from "./page.styles";
import siteCopy from "@/data/copy/site.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = buildPageMetadata({
  title: siteCopy.titleDefault,
  description: siteCopy.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const liveSections = getLiveSections();
  const { home } = pagesCopy;

  return (
    <div className={pageShell()}>
      <SiteHeader />

      <main className="flex-1">
        <section className={s.hero()}>
          <div className={s.heroGrid()}>
            <div className={s.heroCopy()}>
              <span className={cn(pill({ tone: "primary", size: "lg" }), "gap-2")}>
                <GiSparkles className="h-3.5 w-3.5" /> {home.heroBadge}
              </span>
              <h1 className={heading({ level: "hero" })}>
                {home.heroTitlePrefix} <span className="gradient-ink-text">{home.heroTitleHighlight}</span>
                {home.heroTitleSuffix}
              </h1>
              <p className={text({ size: "lead", className: "max-w-2xl" })}>{home.heroLead}</p>
              <div className={s.ctas()}>
                <AppLink href={getSectionUrl(liveSections[0], "landing")} className={button({ variant: "hero", size: "lg" })}>
                  {home.primaryCta} <PiArrowRightBold className="h-4 w-4" />
                </AppLink>
                <AppLink href="/peta/" className={button({ variant: "outline", size: "lg" })}>
                  <GiTreasureMap className="h-4 w-4 text-secondary" /> {home.secondaryCta}
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className={surface({ ambient: true, radius: "hero", padding: "xs", className: "animate-float-slow" })}>
                <div className={s.heroMedia()}>
                  <img src={home.heroCardImage} alt={home.heroCardAlt} className={coverImage({ height: "hero" })} />
                  <div className={s.heroCaption()}>
                    <span className="font-medium">{home.heroCardCaption}</span>
                    <span className="font-semibold text-amber-200">{home.heroCardBadge}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={container({ pad: "section" })}>
          <div className={s.topicsHeader()}>
            <div>
              <span className={eyebrow({ layout: "text", tone: "secondary", weight: "bold" })}>{home.topicsEyebrow}</span>
              <h2 className={heading({ level: "section", spacing: "tight" })}>{home.topicsHeading}</h2>
            </div>
            <AppLink href="/jelajah/" className={s.allLink()}>
              {home.topicsAllLink}
            </AppLink>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {liveSections.map((sec, idx) => (
              <AppLink
                key={sec.id}
                href={getSectionUrl(sec)}
                className={surface({ interactive: true, clip: true, className: "flex flex-col" })}
              >
                <div className="relative h-56 overflow-hidden">
                  <img src={sec.heroImage} alt={sec.title} className={coverImage()} />
                  <div className={imageScrim()} />
                  <span className={cn(pill({ tone: "onImageMuted" }), s.partTag())}>
                    {home.topicPartPrefix} {idx + 1} · {sec.questName}
                  </span>
                </div>
                <div className={s.cardBody()}>
                  <div>
                    <h3 className="font-display text-2xl font-bold">{sec.title}</h3>
                    <p className={text({ className: "mt-2" })}>{sec.summary}</p>
                  </div>
                  <div className={cardFooter()}>
                    <span className={s.cardCta()}>
                      {home.topicCardCta} <PiArrowRightBold className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold text-gold">
                      {home.pointsPrefix} {sec.estimatedTotalXp} {home.pointsUnit}
                    </span>
                  </div>
                </div>
              </AppLink>
            ))}
          </div>
        </section>

        <HomePortalCards />
      </main>
      <SiteFooter />
    </div>
  );
}
