"use client";

import React from "react";
import { motion, AnimatePresence, type Transition } from "framer-motion";
import { Shuffle, CopyPlus, Trash2 } from "lucide-react";
import type { ExtLabConfig } from "@/data/topic-schema";
import { lab } from "./lab.styles";
import { extVessel as s } from "./ExtVesselCard.styles";

interface ExtVesselCardProps {
  readonly which: "A" | "B";
  readonly list: string[];
  readonly unique: string[];
  readonly isEqual: boolean;
  readonly labelMode: "spice" | "number";
  readonly config: ExtLabConfig;
  readonly getName: (id: string) => string;
  readonly onShuffle: () => void;
  readonly onDuplicate: () => void;
  readonly onClear: () => void;
  readonly onToggleItem: (id: string) => void;
}

const TAP_SHRINK = { scale: 0.93 };
const EMPTY_FROM = { opacity: 0 };
const EMPTY_TO = { opacity: 1 };
const ENTRY_FROM = { scale: 0.7, opacity: 0 };
const EXIT_TO = { scale: 0.6, opacity: 0 };
const ENTRY_TRANSITION: Transition = { type: "spring", stiffness: 360, damping: 24 };

export function ExtVesselCard({
  which, list, unique, isEqual, labelMode, config, getName, onShuffle, onDuplicate, onClear, onToggleItem,
}: ExtVesselCardProps) {
  const droppedNotes = list.length === 0 ? (
    <motion.span
      key="empty"
      initial={EMPTY_FROM}
      animate={EMPTY_TO}
      className="mx-auto text-sm italic text-ink-muted"
    >
      {config.emptyLabel}
    </motion.span>
  ) : (
    list.map((id, idx) => {
      const info = config.items.find((i) => i.id === id);
      const isDup = list.indexOf(id) !== idx;
      const itemLook = { scale: 1, opacity: isDup ? 0.6 : 1 };
      const itemStyle: React.CSSProperties = { backgroundColor: info?.color ?? "#334155" };
      const duplicateTag = isDup ? <span className="text-xs opacity-90">{config.dupTag}</span> : null;
      return (
        <motion.span
          key={`${id}-${idx}`}
          layout
          initial={ENTRY_FROM}
          animate={itemLook}
          exit={EXIT_TO}
          transition={ENTRY_TRANSITION}
          className={s.note({ dup: isDup })}
          style={itemStyle}
        >
          {getName(id)}
          {duplicateTag}
        </motion.span>
      );
    })
  );
  const itemToggles = config.items.map(({ id, color, spice, label }) => {
    const isActive = unique.includes(id);
    const toggleItem = () => onToggleItem(id);
    const toggleStyle: React.CSSProperties | undefined = isActive ? { backgroundColor: color, borderColor: color } : undefined;
    const toggleMark = isActive ? "✓ " : "+ ";
    const itemLabel = labelMode === "spice" ? spice : label;
    return (
      <motion.button
        key={id}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={toggleItem}
        className={lab.memberToggle({ active: isActive, shape: "label", tone: "ink" })}
        style={toggleStyle}
      >
        {toggleMark}
        {itemLabel}
      </motion.button>
    );
  });
  return (
    <div className={s.root({ isEqual })}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-display text-lg font-bold">{config.vesselPrefix} {which}</div>
          <div className="text-xs text-ink-muted">
            {list.length} {config.notesUnit} → <strong>{unique.length}</strong> {config.uniqueMembersLabel}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.button type="button" whileTap={TAP_SHRINK} onClick={onShuffle} className={s.action()}>
            <Shuffle className="h-3 w-3" /> {config.shuffleLabel}
          </motion.button>
          <motion.button type="button" whileTap={TAP_SHRINK} onClick={onDuplicate} className={s.action()}>
            <CopyPlus className="h-3 w-3" /> {config.duplicateLabel}
          </motion.button>
          <motion.button type="button" whileTap={TAP_SHRINK} onClick={onClear} className={s.action({ danger: true })} title={config.clearTitle}>
            <Trash2 className="h-3 w-3" />
          </motion.button>
        </div>
      </div>

      <div className={s.dropZone()}>
        <AnimatePresence mode="popLayout">
          {droppedNotes}
        </AnimatePresence>
      </div>

      <div className="space-y-1.5">
        <div className={lab.label({ size: "xs" })}>{config.togglePrompt}</div>
        <div className="flex flex-wrap gap-1.5">
          {itemToggles}
        </div>
      </div>
    </div>
  );
}
