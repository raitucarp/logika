"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map } from "lodash-es";
import type { PropertiesBadgeCopy, PropertiesGraphCopy, RelationPropertyId } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import type { BadgeVerdict } from "./prop-relation-math";
import { verdictNote } from "./prop-witness";
import { prop } from "./PropertiesLabs.styles";

interface PropBadgePanelProps {
  badges: PropertiesBadgeCopy[];
  verdicts: BadgeVerdict[];
  copy: PropertiesGraphCopy;
  focused: RelationPropertyId | null;
  onFocus: (id: RelationPropertyId | null) => void;
}

/** The seven badges of a relation: lit when earned; pick one to read why it holds or breaks. */
export function PropBadgePanel({ badges, verdicts, copy, focused, onFocus }: PropBadgePanelProps) {
  const focusedBadge = find(badges, (b) => b.id === focused);
  const focusedVerdict = find(verdicts, (v) => v.id === focused);
  const earnedOf = (id: RelationPropertyId) => find(verdicts, { id })?.witness === null;

  return (
    <div className={prop.panel()}>
      <div className={prop.badgeGrid()}>
        {map(badges, (b) => {
          const earned = earnedOf(b.id);
          return (
            <motion.button
              key={b.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onFocus(focused === b.id ? null : b.id)}
              className={prop.badge({ earned, focused: focused === b.id })}
            >
              <span className={prop.badgeShort({ earned })}>{b.short}</span>
              <span className={prop.badgeName()}>{b.name}</span>
              <span className={prop.badgeState({ earned })}>{earned ? copy.holdsTag : copy.breaksTag}</span>
            </motion.button>
          );
        })}
      </div>

      {focusedBadge && focusedVerdict ? (
        <motion.div
          key={`${focusedBadge.id}-${focusedVerdict.witness?.kind ?? "ok"}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={prop.detail({ tone: focusedVerdict.witness === null ? "holds" : "breaks" })}
        >
          <div className={prop.detailTitle()}>{focusedBadge.name}</div>
          <p><RichMathText text={focusedBadge.definition} /></p>
          <p>
            <RichMathText text={verdictNote(focusedBadge, focusedVerdict.witness)} />
          </p>
        </motion.div>
      ) : (
        <p className={prop.detail({ tone: "idle" })}><RichMathText text={copy.focusPrompt} /></p>
      )}
    </div>
  );
}
