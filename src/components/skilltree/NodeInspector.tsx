"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiArrowRightBold, PiCheckCircleFill, PiLockSimpleBold, PiXBold } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { AppLink } from "@/components/ui/primitives";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { text } from "@/components/ui/recipes";
import type { TreeNode } from "./types";
import { nodeInspector as s } from "./NodeInspector.styles";

const TIER_LABEL = skilltreeCopy.tierLabels;

export function NodeInspector({
  activeNode,
  onClose,
}: {
  activeNode: TreeNode | null;
  onClose?: () => void;
}) {
  const { inspector } = skilltreeCopy;

  return (
    <AnimatePresence mode="wait">
      {activeNode && (
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={{ duration: 0.18 }}
          className={s.root({ completed: activeNode.completed })}
          style={activeNode.completed ? { borderColor: activeNode.accentVar } : undefined}
        >
          <div className={s.header()}>
            <span
              className={s.tier({ unlocked: activeNode.unlocked })}
              style={activeNode.unlocked ? { color: activeNode.accentVar } : undefined}
            >
              {TIER_LABEL[activeNode.tier]}
            </span>
            <div className="flex items-center gap-2">
              {activeNode.completed ? (
                <span className={s.status({ tone: "completed" })}>
                  <PiCheckCircleFill className="h-3.5 w-3.5" /> {inspector.completedLabel}
                </span>
              ) : !activeNode.unlocked ? (
                <span className={s.status({ tone: "locked" })}>
                  <PiLockSimpleBold className="h-3.5 w-3.5" /> {inspector.lockedLabel}
                </span>
              ) : activeNode.xp ? (
                <span className={s.status({ tone: "xp" })}>
                  <GiSparkles className="h-3 w-3" /> +{activeNode.xp} {inspector.pointsUnit}
                </span>
              ) : null}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={inspector.closeAria}
                  className={s.close()}
                >
                  <PiXBold className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <h3 className={s.title()}>{activeNode.title}</h3>
          <div className={s.subtitle()}>{activeNode.subtitle}</div>
          <p className={text({ size: "sm", className: "mt-2" })}>{activeNode.description}</p>

          {activeNode.href && activeNode.unlocked && (
            <div className="mt-3.5 flex justify-end">
              <AppLink href={activeNode.href} className={s.enter()}>
                {inspector.enterLabel} <PiArrowRightBold className="h-3.5 w-3.5" />
              </AppLink>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
