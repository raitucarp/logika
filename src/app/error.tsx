"use client";

import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ServerErrorScene } from "@/components/errors/ServerErrorScene";
import { pageShell } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";
import site from "@/data/copy/site.json";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className={pageShell()}>
      <title>{site.titleTemplate.replace("%s", errorsCopy.serverError.metaTitle)}</title>
      <SiteHeader />
      <ServerErrorScene error={error} retry={retry} />
    </div>
  );
}
