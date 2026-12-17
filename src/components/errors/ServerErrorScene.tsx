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

interface ServerErrorSceneProps {
  readonly error: unknown;
  readonly retry: () => void;
}

/** The incident code under the proof, when the server sent one. */
function IncidentDigest({ digest }: { readonly digest: string | null }) {
  if (!digest) return null;
  const digestLine = `${copy.digestLabel}: ${digest}`;
  return <p className={s.digest()}>{digestLine}</p>;
}

/** The 500 page, shared by the segment error boundary and the global one. */
export function ServerErrorScene({ error, retry }: ServerErrorSceneProps) {
  useEffect(() => console.error(error), [error]);
  const digest = digestOf(error);
  const { code, eyebrow, formula, heading, lead, image, imageAlt, proofHeading, proof, proofConclusion } = copy;
  const { retryLabel, homeLabel } = copy;
  const retryClassName = button({ variant: "primary", size: "mdPadded" });
  const homeClassName = button({ variant: "outline", size: "mdPadded" });
  const handleRetry = () => retry();
  const formulaLine = <span>{formula}</span>;
  const sceneActions = (
    <>
      <button type="button" onClick={handleRetry} className={retryClassName}>
        {retryLabel}
      </button>
      <AppLink href="/" className={homeClassName}>
        {homeLabel}
      </AppLink>
    </>
  );
  const sceneCopy = { code, eyebrow, heading, lead, image, imageAlt, proofHeading, proof, proofConclusion };

  return (
    <ErrorScene {...sceneCopy} formula={formulaLine} actions={sceneActions}>
      <IncidentDigest digest={digest} />
    </ErrorScene>
  );
}
