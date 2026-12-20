"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ExtLabConfig } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { extVessel as s } from "./ExtVesselCard.styles";
import { TAP_SHRINK, EXT_VESSEL_CARD, VesselActions, VesselName } from "./ExtVesselCard-parts";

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

export function ExtVesselCard({
  which,
  list,
  unique,
  isEqual,
  labelMode,
  config,
  getName,
  onShuffle,
  onDuplicate,
  onClear,
  onToggleItem,
}: ExtVesselCardProps) {
  const emptyNoteKey = "empty";
  const droppedNotes =
    list.length === 0 ? (
      <motion.span key={emptyNoteKey} {...EXT_VESSEL_CARD.emptyNote}>
        {config.emptyLabel}
      </motion.span>
    ) : (
      list.map((id, idx) => {
        const info = config.items.find((i) => i.id === id);
        const isDup = list.indexOf(id) !== idx;
        const itemLook = { scale: 1, opacity: isDup ? 0.6 : 1 };
        const itemStyle: React.CSSProperties = { backgroundColor: info?.color ?? "#334155" };
        const duplicateTag = isDup ? <span {...EXT_VESSEL_CARD.duplicateTag}>{config.dupTag}</span> : null;
        const noteKey = `${id}-${idx}`;
        return (
          <motion.span key={noteKey} {...EXT_VESSEL_CARD.note} animate={itemLook} className={s.note({ dup: isDup })} style={itemStyle}>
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
    const itemButtonClassName = lab.memberToggle({ active: isActive, shape: "label", tone: "ink" });
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleItem}
        className={itemButtonClassName}
        style={toggleStyle}
      >
        {toggleMark}
        {itemLabel}
      </motion.button>
    );
  });
  return (
    <div className={s.root({ isEqual })}>
      <div {...EXT_VESSEL_CARD.vesselHead}>
        <VesselName config={config} which={which} list={list} unique={unique} />
        <VesselActions onShuffle={onShuffle} config={config} onDuplicate={onDuplicate} onClear={onClear} />
      </div>

      <div className={s.dropZone()}>
        <AnimatePresence {...EXT_VESSEL_CARD.noteMotion}>{droppedNotes}</AnimatePresence>
      </div>

      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallLabel}>{config.togglePrompt}</div>
        <div {...EXT_VESSEL_CARD.itemChoices}>{itemToggles}</div>
      </div>
    </div>
  );
}
