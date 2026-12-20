"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map } from "lodash-es";
import type { OrderClassId, OrdersClassCopy, OrdersPropertyCopy } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { failureNote, type ClassVerdict } from "./ord-order-math";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

interface OrdClassPanelProps {
  readonly classes: OrdersClassCopy[];
  readonly properties: OrdersPropertyCopy[];
  readonly verdicts: ClassVerdict[];
  readonly copy: PropertiesGraphCopy;
  readonly failPrefix: string;
  readonly focused: OrderClassId | null;
  readonly onFocus: (id: OrderClassId | null) => void;
}

const TAP_SHRINK = { scale: 0.95 };
const ENTRY_FROM = { opacity: 0, y: 6 };
const ENTRY_TO = { opacity: 1, y: 0 };

interface OrdClassDetailProps {
  readonly orderClass: OrdClassPanelProps["classes"][number];
  readonly verdict: OrdClassPanelProps["verdicts"][number];
  readonly failedProp: OrdClassPanelProps["properties"][number] | undefined;
  readonly failPrefix: string;
}

/** What the focused kind of order asks for, and how this relation fares. */
function OrdClassDetail({ orderClass, verdict: { failed, witness }, failedProp, failPrefix }: OrdClassDetailProps) {
  const { id, name, definition, holdsNote } = orderClass;
  const isHolding = failed === null;
  const detailClassName = prop.detail({ tone: isHolding ? "holds" : "breaks" });
  const outcomeNote = isHolding ? (
    <RichLine text={holdsNote} />
  ) : (
    <p>
      <span className={ord.failLine()}>
        {failPrefix} {failedProp?.name}.
      </span>{" "}
      <RichMathText text={failureNote(failedProp, witness)} />
    </p>
  );
  const detailKey = `${id}-${failed ?? "ok"}`;
  return (
    <motion.div key={detailKey} initial={ENTRY_FROM} animate={ENTRY_TO} className={detailClassName}>
      <div className={prop.detailTitle()}>{name}</div>
      <RichLine text={definition} />
      {outcomeNote}
    </motion.div>
  );
}

const ORD_CLASS_PANEL_PROMPT_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

/** The five kinds of order as chips; pick one to read its definition and the first condition that fails. */
export function OrdClassPanel({ classes, properties, verdicts, copy, failPrefix, focused, onFocus }: OrdClassPanelProps) {
  const focusedClass = find(classes, ({ id }) => id === focused);
  const focusedVerdict = find(verdicts, ({ id }) => id === focused);
  const failedProp = find(properties, ({ id }) => id === focusedVerdict?.failed);
  const earnedOf = (id: OrderClassId) => find(verdicts, { id })?.failed === null;

  const classButtons = map(classes, ({ id, short, name }) => {
    const isEarned = earnedOf(id);
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateTag = isEarned ? copy.holdsTag : copy.breaksTag;
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleFocus}
        className={ord.classChip({ earned: isEarned, focused: focused === id })}
      >
        <span className={prop.badgeShort({ earned: isEarned })}>{short}</span>
        <span className={prop.badgeName()}>{name}</span>
        <span className={prop.badgeState({ earned: isEarned })}>{stateTag}</span>
      </motion.button>
    );
  });
  const isDetailShown = focusedClass && focusedVerdict;
  const detailPanel = isDetailShown ? (
    <OrdClassDetail orderClass={focusedClass} verdict={focusedVerdict} failedProp={failedProp} failPrefix={failPrefix} />
  ) : (
    <RichLine className={ORD_CLASS_PANEL_PROMPT_DETAIL.className} text={copy.focusPrompt} />
  );
  return (
    <div className={prop.panel()}>
      <div className={ord.classGrid()}>{classButtons}</div>

      {detailPanel}
    </div>
  );
}
