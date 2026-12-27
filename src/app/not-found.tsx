import React from "react";
import type { Metadata } from "next";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { PageFrame } from "@/components/PageFrame";
import { EmptySetSecret } from "@/components/errors/EmptySetSecret";
import { ErrorScene } from "@/components/errors/ErrorScene";
import { MissingFormula, NearestPages } from "@/components/errors/MissingPath";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";

type KnownVariant = "ghost" | "primary" | "outline";

interface RenderActionLinkInput {
  href: string;
  label: string;
  variant: string;
}

const copy = errorsCopy.notFound;

export const metadata: Metadata = { title: copy.metaTitle, robots: { index: false, follow: true } };

/** The empty set stands in for the middle digit: 4∅4. */
const EMPTY_SET_GLYPH = "∅";

type ActionVariant = "primary" | "outline" | "ghost";

const whenPrimaryOrOutlineOrGhost = (knownVariant: KnownVariant) => knownVariant;

/** The copy names a button style; an unknown name falls back to the quiet outline. */
const actionVariantOf = (variant: string): ActionVariant =>
  match(variant).with("primary", "outline", "ghost", whenPrimaryOrOutlineOrGhost).otherwise(constant("outline"));

const renderActionLink = ({ href, label, variant }: RenderActionLinkInput) => {
  const actionClassName = button({ variant: actionVariantOf(variant), size: "mdPadded" });
  const { icon: PlaceIcon } = routeLookOf(href);
  return (
    <AppLink key={href} href={href} className={actionClassName}>
      <PlaceIcon className={ICON_SIZES.lg} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {label}
    </AppLink>
  );
};

const actionLinks = map(copy.actions, renderActionLink);

export default function NotFound() {
  const missingFormula = <MissingFormula prefix={copy.formulaPrefix} suffix={copy.formulaSuffix} />;
  return (
    <PageFrame>
      <ErrorScene
        code={copy.code}
        glyph={EMPTY_SET_GLYPH}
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
        <NearestPages heading={copy.suggestHeading} />
        <EmptySetSecret />
      </ErrorScene>
    </PageFrame>
  );
}
