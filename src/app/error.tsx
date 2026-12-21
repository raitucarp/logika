"use client";

import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ServerErrorScene } from "@/components/errors/ServerErrorScene";
import { pageShell } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";
import site from "@/data/copy/site.json";
import { replace } from "lodash-es";

interface ErrorPageProps {
  readonly error: unknown;
  readonly retry: () => void;
}

const pageTitle = replace(site.titleTemplate, "%s", errorsCopy.serverError.metaTitle);

const SHELL_CLASS_NAME = pageShell();

interface ErrorPageShellProps {
  readonly children: React.ReactNode;
}

/** The page frame with its own title, since the failed segment never set one. */
const ErrorPageShell = ({ children }: ErrorPageShellProps) => (
  <div className={SHELL_CLASS_NAME}>
    <title>{pageTitle}</title>
    {children}
  </div>
);

export default function Error({ error, retry }: ErrorPageProps) {
  return (
    <ErrorPageShell>
      <SiteHeader />
      <ServerErrorScene error={error} retry={retry} />
    </ErrorPageShell>
  );
}
