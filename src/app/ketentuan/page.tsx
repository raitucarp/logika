import React from "react";
import type { Metadata } from "next";
import { DocumentPage } from "@/components/document/DocumentPage";
import termsCopy from "@/data/copy/terms.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { title, description } = termsCopy.metadata;

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.terms,
});

export default function TermsPage() {
  return <DocumentPage copy={termsCopy} />;
}
