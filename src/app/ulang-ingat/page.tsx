import React from "react";
import type { Metadata } from "next";
import { ReviewSession } from "@/components/review/ReviewSession";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { PageFrame } from "@/components/PageFrame";
import { GAMIFIED } from "@/components/ui/attributes";
import { container, eyebrow, heading, pill, text } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { REVIEW_DAY_POINTS, formatPointCount } from "@/lib/gamification/points";
import { breadcrumbJsonLinkedData } from "@/lib/seo/json-linked-data";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { PageMain } from "@/components/ui/PageMain";

const {
  metadataTitle: title,
  metadataDescription: description,
  eyebrow: pageName,
  heading: pageHeading,
  lead,
  pointsPrefix,
  pointsUnit,
  pointsSuffix,
} = pagesCopy.review;
const PATH = SITE_ROUTES.review;
const CRUMBS = [{ name: navigationCopy.sectionPage.breadcrumbHome, path: SITE_ROUTES.home }, { name: pageName }];
const STRUCTURED_DATA = [breadcrumbJsonLinkedData(CRUMBS)];
const POINTS_LINE = `${pointsPrefix} ${formatPointCount(REVIEW_DAY_POINTS)} ${pointsUnit} ${pointsSuffix}`;

const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1 space-y-10" }),
  intro: "mx-auto max-w-3xl space-y-3 text-center",
  eyebrow: eyebrow({ layout: "icon", weight: "bold" }),
  heading: heading({ level: "display", spacing: "normal" }),
  lead: text({ size: "base" }),
  points: pill({ tone: "gold", className: GAMIFIED }),
} as const;

export const metadata: Metadata = buildPageMetadata({ title, description, path: PATH });

const { icon: ReviewIcon } = routeLookOf(SITE_ROUTES.review);

const ReviewIntro = () => (
  <header className={CLASS_NAMES.intro}>
    <span className={CLASS_NAMES.eyebrow}>
      <ReviewIcon className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} /> {pageName}
    </span>
    <h1 className={CLASS_NAMES.heading}>{pageHeading}</h1>
    <p className={CLASS_NAMES.lead}>{lead}</p>
    <p className={CLASS_NAMES.points}>{POINTS_LINE}</p>
  </header>
);

export default function ReviewPage() {
  return (
    <PageFrame>
      <JsonLinkedData data={STRUCTURED_DATA} />
      <PageMain className={CLASS_NAMES.main}>
        <ReviewIntro />
        <ReviewSession />
      </PageMain>
    </PageFrame>
  );
}
