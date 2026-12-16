import React from "react";
import type { Metadata } from "next";
import { uniq, words } from "lodash-es";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EmptySetSecret } from "@/components/errors/EmptySetSecret";
import { ErrorScene } from "@/components/errors/ErrorScene";
import { MissingFormula, NearestPages, type PageHint } from "@/components/errors/MissingPath";
import { AppLink } from "@/components/ui/primitives";
import { button, pageShell } from "@/components/ui/recipes";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import errorsCopy from "@/data/copy/errors.json";

const copy = errorsCopy.notFound;

export const metadata: Metadata = { title: copy.metaTitle, robots: { index: false, follow: true } };

const HINTS: PageHint[] = getLiveSections().map((sec) => ({
  title: sec.shortTitle || sec.title,
  href: getSectionUrl(sec),
  keys: uniq(words(`${sec.slug} ${sec.chapterSlug}`, /[a-z0-9]+/g)).filter((w) => w.length > 2),
}));

type Variant = "primary" | "outline" | "ghost";

export default function NotFound() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <ErrorScene
        code={copy.code}
        glyph="∅"
        eyebrow={copy.eyebrow}
        formula={<MissingFormula prefix={copy.formulaPrefix} suffix={copy.formulaSuffix} />}
        heading={copy.heading}
        lead={copy.lead}
        image={copy.image}
        imageAlt={copy.imageAlt}
        proofHeading={copy.proofHeading}
        proof={copy.proof}
        proofConclusion={copy.proofConclusion}
        actions={copy.actions.map((a) => (
          <AppLink key={a.href} href={a.href} className={button({ variant: a.variant as Variant, size: "mdPadded" })}>
            {a.label}
          </AppLink>
        ))}
      >
        <NearestPages heading={copy.suggestHeading} hints={HINTS} />
        <EmptySetSecret />
      </ErrorScene>
      <SiteFooter />
    </div>
  );
}
