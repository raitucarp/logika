import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { CreatorSupportGrid } from "@/components/about/CreatorSupportGrid";
import { container } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { AboutHero, SourceCredit } from "./about-parts";
import { PageMain } from "@/components/ui/PageMain";

const { title, description } = aboutCopy.metadata;
const MAIN_CLASS_NAME = container({ width: "5xl", pad: "page", className: "flex-1 space-y-10" });

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.about,
});

export default function AboutPage() {
  return (
    <PageFrame>
      <PageMain className={MAIN_CLASS_NAME}>
        <AboutHero />
        <CreatorSupportGrid />
        <SourceCredit />
      </PageMain>
    </PageFrame>
  );
}
