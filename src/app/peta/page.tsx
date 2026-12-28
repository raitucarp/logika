import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { PetaExperience } from "@/components/map/PetaExperience";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import seoCopy from "@/data/copy/seo.json";
import { PageMain } from "@/components/ui/PageMain";
import { ImageAltsProvider } from "@/components/ImageAlts";
import { imageAltsOfSources } from "@/lib/image-alts/image-alts";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import type { ChapterNode, PartNode } from "@/data/catalog/types";
import { compact, flatMap, map } from "lodash-es";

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
interface WithHeroImage {
  readonly heroImage?: string;
}

const readHeroImage = ({ heroImage }: WithHeroImage) => heroImage;
const picturesOfPart = (part: PartNode) => [
  part.heroImage,
  ...map(flatMap(part.chapters, readSections), readHeroImage),
];
const readSections = ({ sections }: ChapterNode) => sections;

export default function WorldMapPage() {
  const imageAlts = imageAltsOfSources(compact(flatMap(OPENLOGIC_PARTS, picturesOfPart)));
  return (
    <PageFrame>
      <PageMain className={MAIN_CLASS_NAME}>
        <ImageAltsProvider alts={imageAlts}>
          <PetaExperience />
        </ImageAltsProvider>
      </PageMain>
    </PageFrame>
  );
}
