import React from "react";
import type { Metadata } from "next";
import { DocumentPage } from "@/components/document/DocumentPage";
import helpCopy from "@/data/copy/help.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { title, description } = helpCopy.metadata;

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.help,
});

export default function HelpPage() {
  return <DocumentPage copy={helpCopy} />;
}
