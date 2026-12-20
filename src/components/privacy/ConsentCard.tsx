"use client";

import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button, text } from "@/components/ui/recipes";
import privacyCopy from "@/data/copy/privacy.json";
import { SITE_ROUTES } from "@/data/routes";
import { allowAnalytics, declineAnalytics } from "@/lib/analytics/answers";
import { consentCard as consentCardStyles } from "./privacy.styles";
import { useConsentInvitation } from "./use-consent-invitation";

const { card } = privacyCopy;
const MESSAGE_CLASS_NAME = text({ tone: "ink", size: "sm" });
/** Both answers look the same, so neither is pushed on the visitor. */
const ANSWER_CLASS_NAME = button({ variant: "outline", size: "sm" });

const ConsentActions = () => (
  <div className={consentCardStyles.actions()}>
    <button type={BUTTON_TYPE} onClick={allowAnalytics} className={ANSWER_CLASS_NAME}>
      {card.allowLabel}
    </button>
    <button type={BUTTON_TYPE} onClick={declineAnalytics} className={ANSWER_CLASS_NAME}>
      {card.declineLabel}
    </button>
    <AppLink href={SITE_ROUTES.privacy} className={consentCardStyles.detailsLink()}>
      {card.detailsLabel}
    </AppLink>
  </div>
);

/** A small card in the corner asking to keep progress and study statistics. Reading goes on whether or not it is answered. */
export function ConsentCard() {
  const isInvited = useConsentInvitation();
  if (!isInvited) return null;
  return (
    <aside aria-label={card.ariaLabel} className={consentCardStyles.root()}>
      <p className={MESSAGE_CLASS_NAME}>{card.message}</p>
      <ConsentActions />
    </aside>
  );
}
