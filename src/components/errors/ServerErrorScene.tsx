"use client";

import React, { useEffect } from "react";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";
import { ErrorScene } from "./ErrorScene";
import { errorScene as s } from "./ErrorScene.styles";

const copy = errorsCopy.serverError;

// Server errors arrive as an Error with a digest; a value thrown in the browser may be anything.
const digestOf = (error: unknown) =>
  error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

/** The 500 page, shared by the segment error boundary and the global one. */
export function ServerErrorScene({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  const digest = digestOf(error);

  return (
    <ErrorScene
      code={copy.code}
      eyebrow={copy.eyebrow}
      formula={<span>{copy.formula}</span>}
      heading={copy.heading}
      lead={copy.lead}
      image={copy.image}
      imageAlt={copy.imageAlt}
      proofHeading={copy.proofHeading}
      proof={copy.proof}
      proofConclusion={copy.proofConclusion}
      actions={
        <>
          <button type="button" onClick={() => retry()} className={button({ variant: "primary", size: "mdPadded" })}>
            {copy.retryLabel}
          </button>
          <AppLink href="/" className={button({ variant: "outline", size: "mdPadded" })}>
            {copy.homeLabel}
          </AppLink>
        </>
      }
    >
      {digest && (
        <p className={s.digest()}>
          {copy.digestLabel}: {digest}
        </p>
      )}
    </ErrorScene>
  );
}
