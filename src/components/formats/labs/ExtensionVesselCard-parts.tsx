"use client";

import React from "react";
import { motion, type Transition } from "motion/react";
import { PiShuffleBold, PiCopyBold, PiTrashBold } from "react-icons/pi";
import type { ExtensionLabConfiguration } from "@/data/topic-schema";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { extensionVessel as otherExtensionVessel } from "./ExtensionVesselCard.styles";

export const TAP_SHRINK = { scale: 0.93 };

const EMPTY_FROM = { opacity: 0 };

const EMPTY_TO = { opacity: 1 };

const ENTRY_FROM = { scale: 0.7, opacity: 0 };

const EXIT_TO = { scale: 0.6, opacity: 0 };

const ENTRY_TRANSITION: Transition = { type: "spring", stiffness: 360, damping: 24 };

export const EXTENSION_VESSEL_CARD = {
  emptyNote: { initial: EMPTY_FROM, animate: EMPTY_TO, className: "mx-auto text-sm italic text-ink-muted" },
  duplicateTag: { className: "text-xs opacity-90" },
  note: { layout: true, initial: ENTRY_FROM, exit: EXIT_TO, transition: ENTRY_TRANSITION },
  vesselHead: { className: "flex items-center justify-between gap-2" },
  vesselName: { className: "font-display text-lg font-bold" },
  noteCount: { className: "text-xs text-ink-muted" },
  vesselActions: { className: "flex items-center gap-1.5" },
  clearButton: { type: BUTTON_TYPE, whileTap: TAP_SHRINK, className: otherExtensionVessel.action({ danger: true }) },
  noteMotion: { mode: "popLayout" },
  itemChoices: { className: "flex flex-wrap gap-1.5" },
} as const;

interface VesselActionsProps {
  readonly onShuffle: () => void;
  readonly configuration: ExtensionLabConfiguration;
  readonly onDuplicate: () => void;
  readonly onClear: () => void;
}

/** Shuffle the vessel, drop a member in twice, or empty it. */
export function VesselActions({ onShuffle, configuration, onDuplicate, onClear }: VesselActionsProps) {
  return (
    <div {...EXTENSION_VESSEL_CARD.vesselActions}>
      <motion.button
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={onShuffle}
        className={otherExtensionVessel.action()}
      >
        <PiShuffleBold className={ICON_SIZES.xs} /> {configuration.shuffleLabel}
      </motion.button>
      <motion.button
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={onDuplicate}
        className={otherExtensionVessel.action()}
      >
        <PiCopyBold className={ICON_SIZES.xs} /> {configuration.duplicateLabel}
      </motion.button>
      <motion.button {...EXTENSION_VESSEL_CARD.clearButton} onClick={onClear} title={configuration.clearTitle}>
        <PiTrashBold className={ICON_SIZES.xs} />
      </motion.button>
    </div>
  );
}

interface VesselNameProps {
  readonly configuration: ExtensionLabConfiguration;
  readonly which: "A" | "B";
  readonly list: string[];
  readonly unique: string[];
}

/** The vessel's name and how many notes were dropped in. */
export function VesselName({ configuration, which, list, unique }: VesselNameProps) {
  return (
    <div>
      <div {...EXTENSION_VESSEL_CARD.vesselName}>
        {configuration.vesselPrefix} {which}
      </div>
      <div {...EXTENSION_VESSEL_CARD.noteCount}>
        {list.length} {configuration.notesUnit} → <strong>{unique.length}</strong> {configuration.uniqueMembersLabel}
      </div>
    </div>
  );
}
