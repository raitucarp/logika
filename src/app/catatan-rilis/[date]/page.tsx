import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { map } from "lodash-es";
import { CrumbTrail } from "@/components/navigation/Breadcrumbs";
import { PageFrame } from "@/components/PageFrame";
import { ReleaseArticle } from "@/components/release-notes/ReleaseArticle";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { PageMain } from "@/components/ui/PageMain";
import { container } from "@/components/ui/recipes";
import { RELEASES, findRelease, type Release } from "@/data/release-notes";
import { releaseCrumbs, releaseJsonLinkedData, releaseMetadata } from "@/lib/seo/release-seo";

interface ReleaseRouteProps {
  readonly params: Promise<ReleaseParameters>;
}

interface ReleaseParameters {
  readonly date: string;
}

const MAIN_CLASS_NAME = container({ width: "3xl", pad: "page", className: "flex-1 space-y-10" });

/** Only the days a release went out have a page; any other address is not found. */
export const dynamicParams = false;

const parametersOf = ({ date }: Release): ReleaseParameters => ({ date });

export function generateStaticParams() {
  return map(RELEASES, parametersOf);
}

export async function generateMetadata({ params }: ReleaseRouteProps): Promise<Metadata> {
  const { date } = await params;
  const release = findRelease(date);
  return release ? releaseMetadata(release) : {};
}

export default async function ReleasePage({ params }: ReleaseRouteProps) {
  const { date } = await params;
  const release = findRelease(date);
  if (!release) notFound();
  const crumbs = releaseCrumbs(release);
  const structuredData = releaseJsonLinkedData(release);
  return (
    <PageFrame>
      <JsonLinkedData data={structuredData} />
      <PageMain className={MAIN_CLASS_NAME}>
        <CrumbTrail crumbs={crumbs} />
        <ReleaseArticle release={release} />
      </PageMain>
    </PageFrame>
  );
}
