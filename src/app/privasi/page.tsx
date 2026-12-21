import React from "react";
import type { Metadata } from "next";
import { DocumentPage } from "@/components/document/DocumentPage";
import { ConsentChoice } from "@/components/privacy/ConsentChoice";
import privacyCopy from "@/data/copy/privacy.json";
import { SITE_ROUTES } from "@/data/routes";
import { withServiceNames } from "@/lib/analytics/service-copy";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { title, description } = privacyCopy.metadata;
/** The page names the service that receives the data, from the one place that says which service it is. */
const PRIVACY_PAGE_COPY = withServiceNames(privacyCopy);

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: SITE_ROUTES.privacy,
});

export default function PrivacyPage() {
  return (
    <DocumentPage copy={PRIVACY_PAGE_COPY}>
      <ConsentChoice />
    </DocumentPage>
  );
}
