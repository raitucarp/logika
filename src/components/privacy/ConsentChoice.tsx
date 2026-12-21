"use client";

import type { ReactNode } from "react";
import { BUTTON_TYPE, STATUS_ROLE } from "@/components/ui/attributes";
import { button, surface, text } from "@/components/ui/recipes";
import privacyCopy from "@/data/copy/privacy.json";
import { allowAnalytics, declineAnalytics, withdrawAnalytics } from "@/lib/analytics/answers";
import { useConsent } from "@/lib/analytics/hooks";
import { consentChoice as consentChoiceStyles } from "./privacy.styles";

const { choice } = privacyCopy;
const { statusLabels } = choice;
const BOX_CLASS_NAME = surface({ variant: "inset", padding: "compact" });
const STATUS_CLASS_NAME = text({ tone: "ink", className: "mt-2" });

const answerClassName = (isCurrent: boolean) => button({ variant: isCurrent ? "secondary" : "outline", size: "sm" });

interface ChoicePartProps {
  readonly children: ReactNode;
}

function ChoiceFrame({ children }: ChoicePartProps) {
  return <section className={BOX_CLASS_NAME}>{children}</section>;
}

function ChoiceHeading() {
  return <h2 className={consentChoiceStyles.heading()}>{choice.heading}</h2>;
}

/** Read out when it changes, so a screen-reader user hears the answer take effect. */
function ChoiceStatus({ children }: ChoicePartProps) {
  return (
    <p role={STATUS_ROLE} className={STATUS_CLASS_NAME}>
      {children}
    </p>
  );
}

function ChoiceActions({ children }: ChoicePartProps) {
  return <div className={consentChoiceStyles.actions()}>{children}</div>;
}

interface AnswerButtonProps {
  readonly isCurrent: boolean;
  readonly onAnswer: () => void;
  readonly label: string;
}

/** One of the two answers, pressed while it is the visitor's current one. */
function AnswerButton({ isCurrent, onAnswer, label }: AnswerButtonProps) {
  return (
    <button type={BUTTON_TYPE} aria-pressed={isCurrent} onClick={onAnswer} className={answerClassName(isCurrent)}>
      {label}
    </button>
  );
}

/** The visitor's current answer, with both answers one click away. */
export function ConsentChoice() {
  const consent = useConsent();
  const isAllowed = consent === "granted";
  const isDeclined = consent === "denied";
  const onDecline = isAllowed ? withdrawAnalytics : declineAnalytics;
  return (
    <ChoiceFrame>
      <ChoiceHeading />
      <ChoiceStatus>{statusLabels[consent]}</ChoiceStatus>
      <ChoiceActions>
        <AnswerButton isCurrent={isAllowed} onAnswer={allowAnalytics} label={choice.allowLabel} />
        <AnswerButton isCurrent={isDeclined} onAnswer={onDecline} label={choice.declineLabel} />
      </ChoiceActions>
    </ChoiceFrame>
  );
}
