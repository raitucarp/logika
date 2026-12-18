import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PetaExperience } from "@/components/map/PetaExperience";
import { pageShell } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import seoCopy from "@/data/copy/seo.json";

const { metadataTitle, metadataDescription } = pagesCopy.peta;
const { mapImage } = seoCopy.og;

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: "/peta/",
  imageKey: mapImage,
});

/** Full-bleed: the map runs edge to edge, and the notes and atlas below use the full width too. */
export default function WorldMapPage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className="flex-1">
        <PetaExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
