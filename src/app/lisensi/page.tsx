import React from "react";
import type { Metadata } from "next";
import { DocumentPage } from "@/components/document/DocumentPage";
import licencesCopy from "@/data/copy/licences.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { title, description } = licencesCopy.metadata;

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.licences,
});

export default function LicencesPage() {
  return <DocumentPage copy={licencesCopy} />;
}
