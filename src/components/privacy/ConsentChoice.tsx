"use client";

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

/** The visitor's current answer, with both answers one click away. */
export function ConsentChoice() {
  const consent = useConsent();
  const isAllowed = consent === "granted";
  const isDeclined = consent === "denied";
  const onDecline = isAllowed ? withdrawAnalytics : declineAnalytics;
  return (
    <section className={BOX_CLASS_NAME}>
      <h2 className={consentChoiceStyles.heading()}>{choice.heading}</h2>
      <p role={STATUS_ROLE} className={STATUS_CLASS_NAME}>
        {statusLabels[consent]}
      </p>
      <div className={consentChoiceStyles.actions()}>
        <button
          type={BUTTON_TYPE}
          aria-pressed={isAllowed}
          onClick={allowAnalytics}
          className={answerClassName(isAllowed)}
        >
          {choice.allowLabel}
        </button>
        <button
          type={BUTTON_TYPE}
          aria-pressed={isDeclined}
          onClick={onDecline}
          className={answerClassName(isDeclined)}
        >
          {choice.declineLabel}
        </button>
      </div>
    </section>
  );
}
