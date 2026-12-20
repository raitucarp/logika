"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ExtensionLabConfiguration } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { extensionVessel as otherExtensionVessel } from "./ExtensionVesselCard.styles";
import { TAP_SHRINK, EXTENSION_VESSEL_CARD, VesselActions, VesselName } from "./ExtensionVesselCard-parts";
import type { ExtensionLabItem } from "@/data/schema/interactive-items";

interface ExtensionVesselCardProps {
  readonly which: "A" | "B";
  readonly list: string[];
  readonly unique: string[];
  readonly isEqual: boolean;
  readonly labelMode: "spice" | "number";
  readonly configuration: ExtensionLabConfiguration;
  readonly getName: (id: string) => string;
  readonly onShuffle: () => void;
  readonly onDuplicate: () => void;
  readonly onClear: () => void;
  readonly onToggleItem: (id: string) => void;
}

export function ExtensionVesselCard({
  which,
  list,
  unique,
  isEqual,
  labelMode,
  configuration,
  getName,
  onShuffle,
  onDuplicate,
  onClear,
  onToggleItem,
}: ExtensionVesselCardProps) {
  const emptyNoteKey = "empty";
  const renderVesselItem = (id: string, index: number) => {
    const isListedItem = (item: ExtensionLabItem) => item.id === id;
    const information = configuration.items.find(isListedItem);
    const isDuplicate = list.indexOf(id) !== index;
    const itemLook = { scale: 1, opacity: isDuplicate ? 0.6 : 1 };
    const itemStyle: React.CSSProperties = { backgroundColor: information?.color ?? "#334155" };
    const duplicateTag = isDuplicate ? (
      <span {...EXTENSION_VESSEL_CARD.duplicateTag}>{configuration.duplicateTag}</span>
    ) : null;
    const noteKey = `${id}-${index}`;
    return (
      <motion.span
        key={noteKey}
        {...EXTENSION_VESSEL_CARD.note}
        animate={itemLook}
        className={otherExtensionVessel.note({ duplicate: isDuplicate })}
        style={itemStyle}
      >
        {getName(id)}
        {duplicateTag}
      </motion.span>
    );
  };
  const droppedNotes =
    list.length === 0 ? (
      <motion.span key={emptyNoteKey} {...EXTENSION_VESSEL_CARD.emptyNote}>
        {configuration.emptyLabel}
      </motion.span>
    ) : (
      list.map(renderVesselItem)
    );
  const renderItemToggle = ({ id, color, spice, label }: ExtensionLabItem) => {
    const isActive = unique.includes(id);
    const toggleItem = () => onToggleItem(id);
    const toggleStyle: React.CSSProperties | undefined = isActive
      ? { backgroundColor: color, borderColor: color }
      : undefined;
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
  };
  const itemToggles = configuration.items.map(renderItemToggle);
  return (
    <div className={otherExtensionVessel.root({ isEqual })}>
      <div {...EXTENSION_VESSEL_CARD.vesselHead}>
        <VesselName configuration={configuration} which={which} list={list} unique={unique} />
        <VesselActions
          onShuffle={onShuffle}
          configuration={configuration}
          onDuplicate={onDuplicate}
          onClear={onClear}
        />
      </div>

      <div className={otherExtensionVessel.dropZone()}>
        <AnimatePresence {...EXTENSION_VESSEL_CARD.noteMotion}>{droppedNotes}</AnimatePresence>
      </div>

      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallLabel}>{configuration.togglePrompt}</div>
        <div {...EXTENSION_VESSEL_CARD.itemChoices}>{itemToggles}</div>
      </div>
    </div>
  );
}
