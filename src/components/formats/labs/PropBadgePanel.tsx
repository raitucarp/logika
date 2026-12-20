"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map } from "lodash-es";
import type { PropertiesBadgeCopy, PropertiesGraphCopy, RelationPropertyId } from "@/data/schema/properties-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import type { BadgeVerdict } from "./prop-relation-math";
import { verdictNote } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropBadgePanelProps {
  readonly badges: PropertiesBadgeCopy[];
  readonly verdicts: BadgeVerdict[];
  readonly copy: PropertiesGraphCopy;
  readonly focused: RelationPropertyId | null;
  readonly onFocus: (id: RelationPropertyId | null) => void;
}

const TAP_SHRINK = { scale: 0.95 };
const ENTRY_FROM = { opacity: 0, y: 6 };
const ENTRY_TO = { opacity: 1, y: 0 };

interface PropBadgeDetailProps {
  readonly badge: PropBadgePanelProps["badges"][number];
  readonly witness: PropBadgePanelProps["verdicts"][number]["witness"];
}

/** What the focused property asks for, and the pair that keeps or breaks it. */
function PropBadgeDetail({ badge, witness }: PropBadgeDetailProps) {
  const { id, name, definition } = badge;
  const detailClassName = prop.detail({ tone: witness === null ? "holds" : "breaks" });
  const outcomeText = verdictNote(badge, witness);
  const detailKey = `${id}-${witness?.kind ?? "ok"}`;
  return (
    <motion.div key={detailKey} initial={ENTRY_FROM} animate={ENTRY_TO} className={detailClassName}>
      <div className={prop.detailTitle()}>{name}</div>
      <RichLine text={definition} />
      <RichLine text={outcomeText} />
    </motion.div>
  );
}

const PROP_BADGE_PANEL_PROMPT_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

/** The seven badges of a relation: lit when earned; pick one to read why it holds or breaks. */
export function PropBadgePanel({ badges, verdicts, copy, focused, onFocus }: PropBadgePanelProps) {
  const isFocusedBadge = ({ id }: PropertiesBadgeCopy) => id === focused;
  const focusedBadge = find(badges, isFocusedBadge);
  const isFocusedBadgeForFocusedVerdict = ({ id }: BadgeVerdict) => id === focused;
  const focusedVerdict = find(verdicts, isFocusedBadgeForFocusedVerdict);
  const earnedOf = (id: RelationPropertyId) => find(verdicts, { id })?.witness === null;
  const renderBadgeButton = ({ id, short, name }: PropertiesBadgeCopy) => {
    const isEarned = earnedOf(id);
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateTag = isEarned ? copy.holdsTag : copy.breaksTag;
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleFocus}
        className={prop.badge({ earned: isEarned, focused: focused === id })}
      >
        <span className={prop.badgeShort({ earned: isEarned })}>{short}</span>
        <span className={prop.badgeName()}>{name}</span>
        <span className={prop.badgeState({ earned: isEarned })}>{stateTag}</span>
      </motion.button>
    );
  };

  const badgeButtons = map(badges, renderBadgeButton);
  const isDetailShown = focusedBadge && focusedVerdict;
  const detailPanel = isDetailShown ? (
    <PropBadgeDetail badge={focusedBadge} witness={focusedVerdict.witness} />
  ) : (
    <RichLine className={PROP_BADGE_PANEL_PROMPT_DETAIL.className} text={copy.focusPrompt} />
  );
  return (
    <div className={prop.panel()}>
      <div className={prop.badgeGrid()}>{badgeButtons}</div>

      {detailPanel}
    </div>
  );
}
