"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map } from "lodash-es";
import type { OrderClassId, OrdersClassCopy, OrdersPropertyCopy } from "@/data/schema/orders-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { failureNote, type ClassVerdict } from "./ord-order-math";
import { prop } from "./PropertiesLabs.styles";
import { ord } from "./OrdersLabs.styles";

interface OrdClassPanelProps {
  classes: OrdersClassCopy[];
  properties: OrdersPropertyCopy[];
  verdicts: ClassVerdict[];
  copy: PropertiesGraphCopy;
  failPrefix: string;
  focused: OrderClassId | null;
  onFocus: (id: OrderClassId | null) => void;
}

/** The five kinds of order as chips; pick one to read its definition and the first condition that fails. */
export function OrdClassPanel({ classes, properties, verdicts, copy, failPrefix, focused, onFocus }: OrdClassPanelProps) {
  const focusedClass = find(classes, (c) => c.id === focused);
  const focusedVerdict = find(verdicts, (v) => v.id === focused);
  const failedProp = find(properties, (p) => p.id === focusedVerdict?.failed);
  const earnedOf = (id: OrderClassId) => find(verdicts, { id })?.failed === null;

  return (
    <div className={prop.panel()}>
      <div className={ord.classGrid()}>
        {map(classes, (c) => {
          const earned = earnedOf(c.id);
          return (
            <motion.button
              key={c.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onFocus(focused === c.id ? null : c.id)}
              className={ord.classChip({ earned, focused: focused === c.id })}
            >
              <span className={prop.badgeShort({ earned })}>{c.short}</span>
              <span className={prop.badgeName()}>{c.name}</span>
              <span className={prop.badgeState({ earned })}>{earned ? copy.holdsTag : copy.breaksTag}</span>
            </motion.button>
          );
        })}
      </div>

      {focusedClass && focusedVerdict ? (
        <motion.div
          key={`${focusedClass.id}-${focusedVerdict.failed ?? "ok"}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={prop.detail({ tone: focusedVerdict.failed === null ? "holds" : "breaks" })}
        >
          <div className={prop.detailTitle()}>{focusedClass.name}</div>
          <p><RichMathText text={focusedClass.definition} /></p>
          {focusedVerdict.failed === null ? (
            <p><RichMathText text={focusedClass.holdsNote} /></p>
          ) : (
            <p>
              <span className={ord.failLine()}>{failPrefix} {failedProp?.name}.</span>{" "}
              <RichMathText text={failureNote(failedProp, focusedVerdict.witness)} />
            </p>
          )}
        </motion.div>
      ) : (
        <p className={prop.detail({ tone: "idle" })}><RichMathText text={copy.focusPrompt} /></p>
      )}
    </div>
  );
}
