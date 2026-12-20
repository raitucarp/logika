import React from "react";
import type { Metadata } from "next";
import { DocumentPage } from "@/components/document/DocumentPage";
import { ConsentChoice } from "@/components/privacy/ConsentChoice";
import privacyCopy from "@/data/copy/privacy.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { title, description } = privacyCopy.metadata;

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.privacy,
});

export default function PrivacyPage() {
  return (
    <DocumentPage copy={privacyCopy}>
      <ConsentChoice />
    </DocumentPage>
  );
}
