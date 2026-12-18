import React from "react";
import type { Metadata } from "next";
import { uniq, words } from "lodash-es";
import { match } from "ts-pattern";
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

const SLUG_WORD = /[a-z0-9]+/g;
/** Words this short ("di", "ke") say nothing about which page was meant. */
const MIN_KEY_LENGTH = 3;

const HINTS: PageHint[] = getLiveSections().map((section) => {
  const { shortTitle, title, slug, chapterSlug } = section;
  const slugWords = uniq(words(`${slug} ${chapterSlug}`, SLUG_WORD));
  return {
    title: shortTitle || title,
    href: getSectionUrl(section),
    keys: slugWords.filter((slugWord) => slugWord.length >= MIN_KEY_LENGTH),
  };
});

type ActionVariant = "primary" | "outline" | "ghost";

/** The copy names a button style; an unknown name falls back to the quiet outline. */
const actionVariantOf = (variant: string): ActionVariant =>
  match(variant)
    .with("primary", "outline", "ghost", (knownVariant) => knownVariant)
    .otherwise(() => "outline");

const actionLinks = copy.actions.map(({ href, label, variant }) => {
  const actionClassName = button({ variant: actionVariantOf(variant), size: "mdPadded" });
  return (
    <AppLink key={href} href={href} className={actionClassName}>
      {label}
    </AppLink>
  );
});

export default function NotFound() {
  const missingFormula = <MissingFormula prefix={copy.formulaPrefix} suffix={copy.formulaSuffix} />;
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <ErrorScene
        code={copy.code}
        glyph="∅"
        eyebrow={copy.eyebrow}
        formula={missingFormula}
        heading={copy.heading}
        lead={copy.lead}
        image={copy.image}
        imageAlt={copy.imageAlt}
        proofHeading={copy.proofHeading}
        proof={copy.proof}
        proofConclusion={copy.proofConclusion}
        actions={actionLinks}
      >
        <NearestPages heading={copy.suggestHeading} hints={HINTS} />
        <EmptySetSecret />
      </ErrorScene>
      <SiteFooter />
    </div>
  );
}
