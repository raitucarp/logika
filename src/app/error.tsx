"use client";

import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ServerErrorScene } from "@/components/errors/ServerErrorScene";
import { pageShell } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";
import site from "@/data/copy/site.json";

interface ErrorPageProps {
  readonly error: unknown;
  readonly retry: () => void;
}

const pageTitle = site.titleTemplate.replace("%s", errorsCopy.serverError.metaTitle);

export default function Error({ error, retry }: ErrorPageProps) {
  return (
    <div className={pageShell()}>
      <title>{pageTitle}</title>
      <SiteHeader />
      <ServerErrorScene error={error} retry={retry} />
    </div>
  );
}
