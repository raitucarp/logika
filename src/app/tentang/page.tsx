import React from "react";
import type { Metadata } from "next";
import { PiBookOpenTextDuotone } from "react-icons/pi";
import { GiCompass, GiSparkles } from "react-icons/gi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CreatorSupportGrid } from "@/components/about/CreatorSupportGrid";
import { AppLink } from "@/components/ui/primitives";
import { container, pageShell, surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navCopy from "@/data/copy/navigation.json";
import site from "@/data/copy/site.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { about as s } from "./page.styles";

export const metadata: Metadata = buildPageMetadata({
  title: aboutCopy.metadata.title,
  description: aboutCopy.metadata.description,
  path: "/tentang/",
});

export default function AboutPage() {
  const { hero, creator, sourceCredit } = aboutCopy;

  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={container({ width: "5xl", pad: "page", className: "flex-1 space-y-10" })}>
        <header className={surface({ padding: "xl", className: s.hero() })}>
          <div className="space-y-4 lg:col-span-7">
            <span className={s.badge()}>
              <GiSparkles className="h-3.5 w-3.5" /> {hero.badge}
            </span>
            <h1 className={s.title()}>{hero.heading}</h1>
            <p className={text({ className: "sm:text-base" })}>
              <strong>{navCopy.brand.name}</strong> (<code>{new URL(site.baseUrl).host}</code>) {hero.leadPrefix}{" "}
              <strong>{creator.name}</strong> (<strong className="text-primary">{creator.handle}</strong>), {hero.leadSuffix}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className={surface({ radius: "2xl", padding: "frame", clip: true })}>
              <img src={hero.image} alt={hero.imageAlt} className={s.heroImage()} />
            </div>
          </div>
        </header>

        <CreatorSupportGrid />

        <section className={surface({ variant: "inset", padding: "lg", className: s.credit() })}>
          <div className="space-y-2">
            <div className={s.creditBadge()}>
              <PiBookOpenTextDuotone className="h-4 w-4" /> {sourceCredit.badge}
            </div>
            <h3 className="font-display text-2xl font-bold">{sourceCredit.heading}</h3>
            <p className={text()}>
              {sourceCredit.bodyPrefix}{" "}
              <a href={sourceCredit.openLogicUrl} target="_blank" rel="noreferrer" className={s.extLink()}>
                {sourceCredit.openLogicLabel}
              </a>{" "}
              (
              <a href={sourceCredit.repoUrl} target="_blank" rel="noreferrer" className={s.extLink()}>
                {sourceCredit.repoLabel}
              </a>
              ) {sourceCredit.licensePrefix}{" "}
              <a href={sourceCredit.licenseUrl} target="_blank" rel="noreferrer" className={s.extLink()}>
                {sourceCredit.licenseLabel}
              </a>
              .
            </p>
          </div>
          <div className={s.ctas()}>
            <AppLink href="/peta/" className={s.cta({ tone: "secondary" })}>
              <GiCompass className="h-4 w-4" /> {sourceCredit.ctaMap}
            </AppLink>
            <AppLink href="/profil/" className={s.cta({ tone: "outline" })}>
              {sourceCredit.ctaProfile}
            </AppLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
