"use client";

import React from "react";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { SECTION_BY_SLUG } from "@/lib/gamification/points";
import { reviewSession as reviewStyles } from "./ReviewSession.styles";

const { promptQuestion, revealButton, forgotButton, rememberedButton, topicPrefix, readingPrefix } = pagesCopy.review;
const ENGLISH = "en";

interface EntryProps {
  readonly entry: GlossaryEntry;
}

/** The symbol and its name, the side the reader tries to explain from memory. */
function CardFront({ entry }: EntryProps) {
  const symbol =
    entry.kind === "simbol" ? (
      <div className={reviewStyles.symbol()}>
        <MathTex tex={entry.tex} />
      </div>
    ) : null;
  return (
    <>
      {symbol}
      <h2 className={reviewStyles.name()}>
        {entry.name}
        <span lang={ENGLISH} className={reviewStyles.english()}>
          {entry.english}
        </span>
      </h2>
    </>
  );
}

/** The meaning, how a symbol is read, and the topic to go back to. */
function CardBack({ entry }: EntryProps) {
  const section = SECTION_BY_SLUG[entry.topic];
  const reading =
    entry.kind === "simbol" ? <p className={reviewStyles.detail()}>{`${readingPrefix} “${entry.reading}”`}</p> : null;
  const topicLine = section ? (
    <p className={reviewStyles.detail()}>
      {topicPrefix}{" "}
      <AppLink href={getSectionUrl(section)} className={reviewStyles.link()}>
        {section.title}
      </AppLink>
    </p>
  ) : null;
  return (
    <div className={reviewStyles.answer()}>
      <p className={reviewStyles.meaning()}>
        <RichMathText text={entry.meaning} />
      </p>
      {reading}
      {topicLine}
    </div>
  );
}

const QuestionLine = () => <p className={reviewStyles.question()}>{promptQuestion}</p>;

interface ActionRowProps {
  readonly children: React.ReactNode;
}

const ActionRow = ({ children }: ActionRowProps) => <div className={reviewStyles.actions()}>{children}</div>;

interface ActionButtonProps {
  readonly onClick: () => void;
  readonly className: string;
  readonly children: React.ReactNode;
}

const ActionButton = ({ onClick, className, children }: ActionButtonProps) => (
  <button type={BUTTON_TYPE} onClick={onClick} className={className}>
    {children}
  </button>
);

interface ReviewCardProps {
  readonly entry: GlossaryEntry;
  readonly isRevealed: boolean;
  readonly reveal: () => void;
  readonly answer: (remembered: boolean) => void;
}

/** One card: recall first, then the meaning and an honest self-grade. */
export function ReviewCard({ entry, isRevealed, reveal, answer }: ReviewCardProps) {
  const answerForgot = () => answer(false);
  const answerRemembered = () => answer(true);
  const quietButton = reviewStyles.button({ tone: "quiet" });
  const mainButton = reviewStyles.button();
  if (!isRevealed) {
    return (
      <>
        <CardFront entry={entry} />
        <QuestionLine />
        <ActionRow>
          <ActionButton onClick={reveal} className={mainButton}>
            {revealButton}
          </ActionButton>
        </ActionRow>
      </>
    );
  }
  return (
    <>
      <CardFront entry={entry} />
      <CardBack entry={entry} />
      <ActionRow>
        <ActionButton onClick={answerForgot} className={quietButton}>
          {forgotButton}
        </ActionButton>
        <ActionButton onClick={answerRemembered} className={mainButton}>
          {rememberedButton}
        </ActionButton>
      </ActionRow>
    </>
  );
}
