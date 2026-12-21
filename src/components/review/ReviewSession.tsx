"use client";

import React from "react";
import { match } from "ts-pattern";
import { AppLink } from "@/components/ui/primitives";
import { GAMIFIED, POLITE_UPDATES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { joinClassNames } from "@/lib/class-names";
import { ReviewCard } from "./ReviewCard";
import { reviewSession as reviewStyles } from "./ReviewSession.styles";
import { useReviewSession, type ReviewSession as Session } from "./use-review-session";

const { loading, emptyHeading, emptyBody, emptyLink, cardCounterPrefix, cardCounterMiddle } = pagesCopy.review;
const { doneHeading, doneRememberedMiddle, doneRememberedSuffix, doneBody, savingNote } = pagesCopy.review;

const CLASS_NAMES = {
  panel: joinClassNames(GAMIFIED, reviewStyles.panel()),
} as const;

const LoadingPanel = () => <p className={reviewStyles.body()}>{loading}</p>;

const EmptyPanel = () => (
  <>
    <h2 className={reviewStyles.heading()}>{emptyHeading}</h2>
    <p className={reviewStyles.body()}>{emptyBody}</p>
    <AppLink href={SITE_ROUTES.catalog} className={reviewStyles.button()}>
      {emptyLink}
    </AppLink>
  </>
);

interface SessionProps {
  readonly session: Session;
}

/** The day is done: how many cards the reader knew, when they practised just now. */
function DonePanel({ session: { cardIndex, rememberedCount } }: SessionProps) {
  const rememberedLine = `${rememberedCount} ${doneRememberedMiddle} ${cardIndex} ${doneRememberedSuffix}`;
  const tally = cardIndex > 0 ? <p className={reviewStyles.body()}>{rememberedLine}</p> : null;
  return (
    <>
      <h2 className={reviewStyles.heading()}>{doneHeading}</h2>
      {tally}
      <p className={reviewStyles.body()}>{doneBody}</p>
    </>
  );
}

function PractisePanel({ session }: SessionProps) {
  const { cards, cardIndex, isRevealed, reveal, answer } = session;
  const counter = `${cardCounterPrefix} ${cardIndex + 1} ${cardCounterMiddle} ${cards.length}`;
  return (
    <>
      <p className={reviewStyles.counter()}>{counter}</p>
      <ReviewCard entry={cards[cardIndex]} isRevealed={isRevealed} reveal={reveal} answer={answer} />
    </>
  );
}

interface SessionFrameProps {
  readonly children: React.ReactNode;
}

/** The live region the stages replace each other in, with the note on where answers are kept. */
const SessionFrame = ({ children }: SessionFrameProps) => (
  <section aria-live={POLITE_UPDATES} className={CLASS_NAMES.panel}>
    {children}
    <p className={reviewStyles.note()}>{savingNote}</p>
  </section>
);

/** Today's Ulang Ingat, from loading to the last card. */
export function ReviewSession() {
  const session = useReviewSession();
  const renderLoading = () => <LoadingPanel />;
  const renderEmpty = () => <EmptyPanel />;
  const renderDone = () => <DonePanel session={session} />;
  const renderPractice = () => <PractisePanel session={session} />;
  const stagePanel = match(session.stage)
    .with("loading", renderLoading)
    .with("empty", renderEmpty)
    .with("done", renderDone)
    .with("practising", renderPractice)
    .exhaustive();
  return <SessionFrame>{stagePanel}</SessionFrame>;
}
