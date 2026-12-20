"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map } from "lodash-es";
import type { OrderClassId, OrdersClassCopy, OrdersPropertyCopy } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { failureNote, type ClassVerdict } from "./order-order-math";
import { prop } from "./PropertiesLabs.styles";
import { order } from "./OrdersLabs.styles";

interface OrderClassPanelProps {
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

interface OrderClassDetailProps {
  readonly orderClass: OrderClassPanelProps["classes"][number];
  readonly verdict: OrderClassPanelProps["verdicts"][number];
  readonly failedProp: OrderClassPanelProps["properties"][number] | undefined;
  readonly failPrefix: string;
}

/** What the focused kind of order asks for, and how this relation fares. */
function OrderClassDetail({ orderClass, verdict: { failed, witness }, failedProp, failPrefix }: OrderClassDetailProps) {
  const { id, name, definition, holdsNote } = orderClass;
  const isHolding = failed === null;
  const detailClassName = prop.detail({ tone: isHolding ? "holds" : "breaks" });
  const outcomeNote = isHolding ? (
    <RichLine text={holdsNote} />
  ) : (
    <p>
      <span className={order.failLine()}>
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

const ORDER_CLASS_PANEL_PROMPT_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

/** The five kinds of order as chips; pick one to read its definition and the first condition that fails. */
export function OrderClassPanel({
  classes,
  properties,
  verdicts,
  copy,
  failPrefix,
  focused,
  onFocus,
}: OrderClassPanelProps) {
  const isFocusedClass = ({ id }: OrdersClassCopy) => id === focused;
  const focusedClass = find(classes, isFocusedClass);
  const isFocusedClassForFocusedVerdict = ({ id }: ClassVerdict) => id === focused;
  const focusedVerdict = find(verdicts, isFocusedClassForFocusedVerdict);
  const isFailedProperty = ({ id }: OrdersPropertyCopy) => id === focusedVerdict?.failed;
  const failedProp = find(properties, isFailedProperty);
  const earnedOf = (id: OrderClassId) => find(verdicts, { id })?.failed === null;
  const renderClassButton = ({ id, short, name }: OrdersClassCopy) => {
    const isEarned = earnedOf(id);
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateTag = isEarned ? copy.holdsTag : copy.breaksTag;
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleFocus}
        className={order.classChip({ earned: isEarned, focused: focused === id })}
      >
        <span className={prop.badgeShort({ earned: isEarned })}>{short}</span>
        <span className={prop.badgeName()}>{name}</span>
        <span className={prop.badgeState({ earned: isEarned })}>{stateTag}</span>
      </motion.button>
    );
  };

  const classButtons = map(classes, renderClassButton);
  const isDetailShown = focusedClass && focusedVerdict;
  const detailPanel = isDetailShown ? (
    <OrderClassDetail
      orderClass={focusedClass}
      verdict={focusedVerdict}
      failedProp={failedProp}
      failPrefix={failPrefix}
    />
  ) : (
    <RichLine className={ORDER_CLASS_PANEL_PROMPT_DETAIL.className} text={copy.focusPrompt} />
  );
  return (
    <div className={prop.panel()}>
      <div className={order.classGrid()}>{classButtons}</div>

      {detailPanel}
    </div>
  );
}
