"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, CopyPlus, Trash2 } from "lucide-react";
import type { ExtLabConfig } from "@/data/topic-schema";
import { lab } from "./lab.styles";
import { extVessel as s } from "./ExtVesselCard.styles";

interface ExtVesselCardProps {
  which: "A" | "B";
  list: string[];
  unique: string[];
  isEqual: boolean;
  labelMode: "spice" | "number";
  config: ExtLabConfig;
  getName: (id: string) => string;
  onShuffle: () => void;
  onDuplicate: () => void;
  onClear: () => void;
  onToggleItem: (id: string) => void;
}

export function ExtVesselCard(props: ExtVesselCardProps) {
  const { which, list, unique, isEqual, labelMode, config, getName } = props;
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
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onShuffle} className={s.action()}>
            <Shuffle className="h-3 w-3" /> {config.shuffleLabel}
          </motion.button>
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onDuplicate} className={s.action()}>
            <CopyPlus className="h-3 w-3" /> {config.duplicateLabel}
          </motion.button>
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onClear} className={s.action({ danger: true })} title={config.clearTitle}>
            <Trash2 className="h-3 w-3" />
          </motion.button>
        </div>
      </div>

      <div className={s.dropZone()}>
        <AnimatePresence mode="popLayout">
          {list.length === 0 ? (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mx-auto text-sm italic text-ink-muted"
            >
              {config.emptyLabel}
            </motion.span>
          ) : (
            list.map((id, idx) => {
              const info = config.items.find((i) => i.id === id);
              const isDup = list.indexOf(id) !== idx;
              return (
                <motion.span
                  key={`${id}-${idx}`}
                  layout
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: isDup ? 0.6 : 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className={s.note({ dup: isDup })}
                  style={{ backgroundColor: info?.color ?? "#334155" }}
                >
                  {getName(id)}
                  {isDup && <span className="text-[10px] opacity-90">{config.dupTag}</span>}
                </motion.span>
              );
            })
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-1.5">
        <div className={lab.label({ size: "xs" })}>{config.togglePrompt}</div>
        <div className="flex flex-wrap gap-1.5">
          {config.items.map((item) => {
            const active = unique.includes(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => props.onToggleItem(item.id)}
                className={lab.memberToggle({ active, shape: "label", tone: "ink" })}
                style={active ? { backgroundColor: item.color, borderColor: item.color } : undefined}
              >
                {active ? "✓ " : "+ "}
                {labelMode === "spice" ? item.spice : item.label}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
