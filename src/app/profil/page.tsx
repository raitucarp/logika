import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { PageMain } from "@/components/ui/PageMain";
import { SkillTreeView } from "@/components/SkillTreeView";
import { container, eyebrow, heading } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { profil } = pagesCopy;
const { metadataTitle, metadataDescription, eyebrow: eyebrowText, heading: headingText } = profil;
const CLASS_NAMES = {
  main: container({ width: "6xl", pad: "page", className: "flex-1" }),
  heading: "mb-8",
  eyebrow: eyebrow({ layout: "text", tone: "gold", weight: "bold" }),
  title: heading({ level: "display", spacing: "normal" }),
} as const;

/**
 * The page is drawn from progress kept in the reader's own browser, so a crawler only sees an empty shell. Keep it out
 * of the index (and the sitemap) but let crawlers follow its links.
 */
const ROBOTS = { index: false, follow: true };

export const metadata: Metadata = {
  ...buildPageMetadata({ title: metadataTitle, description: metadataDescription, path: SITE_ROUTES.profile }),
  robots: ROBOTS,
};

const ProfileHeading = () => (
  <header className={CLASS_NAMES.heading}>
    <span className={CLASS_NAMES.eyebrow}>{eyebrowText}</span>
    <h1 className={CLASS_NAMES.title}>{headingText}</h1>
  </header>
);

export default function ProfilePage() {
  return (
    <PageFrame>
      <PageMain className={CLASS_NAMES.main}>
        <ProfileHeading />
        <SkillTreeView />
      </PageMain>
    </PageFrame>
  );
}
