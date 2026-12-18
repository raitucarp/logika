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

const { metadata: aboutMetadata, hero, creator, sourceCredit } = aboutCopy;
const { name: brandName } = navCopy.brand;
const SITE_HOST = new URL(site.baseUrl).host;
const MAIN_CLASS_NAME = container({ width: "5xl", pad: "page", className: "flex-1 space-y-10" });
const HERO_CLASS_NAME = surface({ padding: "xl", className: s.hero() });
const LEAD_CLASS_NAME = text({ className: "sm:text-base" });
const FRAME_CLASS_NAME = surface({ radius: "2xl", padding: "frame", clip: true });
const CREDIT_CLASS_NAME = surface({ variant: "inset", padding: "lg", className: s.credit() });

export const metadata: Metadata = buildPageMetadata({
  title: aboutMetadata.title,
  description: aboutMetadata.description,
  path: "/tentang/",
});

/** A link that leaves the site, opened in a new tab. */
function ExternalLink({ href, label }: { readonly href: string; readonly label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={s.extLink()}>
      {label}
    </a>
  );
}

export default function AboutPage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={MAIN_CLASS_NAME}>
        <header className={HERO_CLASS_NAME}>
          <div className="space-y-4 lg:col-span-7">
            <span className={s.badge()}>
              <GiSparkles className="h-3.5 w-3.5" /> {hero.badge}
            </span>
            <h1 className={s.title()}>{hero.heading}</h1>
            <p className={LEAD_CLASS_NAME}>
              <strong>{brandName}</strong> (<code>{SITE_HOST}</code>) {hero.leadPrefix}{" "}
              <strong>{creator.name}</strong> (<strong className="text-primary">{creator.handle}</strong>), {hero.leadSuffix}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className={FRAME_CLASS_NAME}>
              <img src={hero.image} alt={hero.imageAlt} className={s.heroImage()} />
            </div>
          </div>
        </header>

        <CreatorSupportGrid />

        <section className={CREDIT_CLASS_NAME}>
          <div className="space-y-2">
            <div className={s.creditBadge()}>
              <PiBookOpenTextDuotone className="h-4 w-4" /> {sourceCredit.badge}
            </div>
            <h3 className="font-display text-2xl font-bold">{sourceCredit.heading}</h3>
            <p className={text()}>
              {sourceCredit.bodyPrefix}{" "}
              <ExternalLink href={sourceCredit.openLogicUrl} label={sourceCredit.openLogicLabel} />{" "}
              (
              <ExternalLink href={sourceCredit.repoUrl} label={sourceCredit.repoLabel} />
              ) {sourceCredit.licensePrefix}{" "}
              <ExternalLink href={sourceCredit.licenseUrl} label={sourceCredit.licenseLabel} />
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
