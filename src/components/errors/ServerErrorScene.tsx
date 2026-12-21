"use client";

import React, { useEffect } from "react";
import { PiArrowCounterClockwiseBold } from "react-icons/pi";
import { routeLookOf } from "@/components/navigation/route-looks";
import { BUTTON_TYPE, ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import errorsCopy from "@/data/copy/errors.json";
import { ErrorScene } from "./ErrorScene";
import { errorScene as errorSceneStyles } from "./ErrorScene.styles";

const copy = errorsCopy.serverError;
const { retryLabel, homeLabel } = copy;
const HOME_URL = "/";
const RETRY_CLASS_NAME = button({ variant: "primary", size: "mdPadded" });
const HOME_CLASS_NAME = button({ variant: "outline", size: "mdPadded" });
const { icon: HomeIcon } = routeLookOf(HOME_URL);

// Server errors arrive as an Error with a digest; a value thrown in the browser may be anything.
const digestOf = (error: unknown) =>
  error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

interface ServerErrorSceneProps {
  readonly error: unknown;
  readonly retry: () => void;
}

interface IncidentDigestProps {
  readonly digest: string | null;
}

/** The incident code under the proof, when the server sent one. */
function IncidentDigest({ digest }: IncidentDigestProps) {
  if (!digest) return null;
  const digestLine = `${copy.digestLabel}: ${digest}`;
  return <p className={errorSceneStyles.digest()}>{digestLine}</p>;
}

interface RecoveryActionsProps {
  readonly onRetry: () => void;
}

/** The two ways out: try the page again, or go home. */
const RecoveryActions = ({ onRetry }: RecoveryActionsProps) => (
  <>
    <button type={BUTTON_TYPE} onClick={onRetry} className={RETRY_CLASS_NAME}>
      <PiArrowCounterClockwiseBold className={ICON_SIZES.lg} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {retryLabel}
    </button>
    <AppLink href={HOME_URL} className={HOME_CLASS_NAME}>
      <HomeIcon className={ICON_SIZES.lg} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {homeLabel}
    </AppLink>
  </>
);

interface FormulaLineProps {
  readonly formula: string;
}

const FormulaLine = ({ formula }: FormulaLineProps) => <span>{formula}</span>;

/** The 500 page, shared by the segment error boundary and the global one. */
export function ServerErrorScene({ error, retry }: ServerErrorSceneProps) {
  const logServerError = () => console.error(error);
  useEffect(logServerError, [error]);
  const digest = digestOf(error);
  const { code, eyebrow, formula, heading, lead, image, imageAlt, proofHeading, proof, proofConclusion } = copy;
  const handleRetry = () => retry();
  const formulaLine = <FormulaLine formula={formula} />;
  const sceneActions = <RecoveryActions onRetry={handleRetry} />;
  const sceneCopy = { code, eyebrow, heading, lead, image, imageAlt, proofHeading, proof, proofConclusion };

  return (
    <ErrorScene {...sceneCopy} formula={formulaLine} actions={sceneActions}>
      <IncidentDigest digest={digest} />
    </ErrorScene>
  );
}
