import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { PetaExperience } from "@/components/map/PetaExperience";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import seoCopy from "@/data/copy/seo.json";
import { PageMain } from "@/components/ui/PageMain";

const { metadataTitle, metadataDescription } = pagesCopy.peta;
const { mapImage } = seoCopy.og;
const MAIN_CLASS_NAME = "flex-1";

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: SITE_ROUTES.map,
  imageKey: mapImage,
});

/** Full-bleed: the map runs edge to edge, and the notes and atlas below use the full width too. */
export default function WorldMapPage() {
  return (
    <PageFrame>
      <PageMain className={MAIN_CLASS_NAME}>
        <PetaExperience />
      </PageMain>
    </PageFrame>
  );
}
