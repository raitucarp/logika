"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, CopyPlus, Trash2 } from "lucide-react";

export const EXT_ITEMS = [
  { id: "1", label: "1", spice: "Cengkih", color: "#c85a32" },
  { id: "2", label: "2", spice: "Pala", color: "#c6871b" },
  { id: "3", label: "3", spice: "Kayu Manis", color: "#2f6f52" },
  { id: "4", label: "4", spice: "Kapulaga", color: "#2b59c3" },
  { id: "5", label: "5", spice: "Lada", color: "#7c3aed" },
  { id: "6", label: "6", spice: "Jahe", color: "#be185d" },
];

interface ExtVesselCardProps {
  which: "A" | "B";
  list: string[];
  unique: string[];
  isEqual: boolean;
  labelMode: "spice" | "number";
  getName: (id: string) => string;
  onShuffle: () => void;
  onDuplicate: () => void;
  onClear: () => void;
  onToggleItem: (id: string) => void;
}

export function ExtVesselCard(props: ExtVesselCardProps) {
  const { which, list, unique, isEqual, labelMode, getName } = props;
  const actionBtnCls = "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer";
  const actionBtnStyle = { borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" };
  return (
    <div
      className="rounded-3xl p-5 space-y-4"
      style={{
        backgroundColor: "var(--bg-canvas)",
        border: `1.5px solid ${isEqual ? "var(--accent-secondary)" : "var(--border-strong)"}`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-display text-lg font-bold">Wadah {which}</div>
          <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Tertulis {list.length} catatan → <strong>{unique.length}</strong> anggota unik
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onShuffle} className={actionBtnCls} style={actionBtnStyle}>
            <Shuffle className="h-3 w-3" /> Acak
          </motion.button>
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onDuplicate} className={actionBtnCls} style={actionBtnStyle}>
            <CopyPlus className="h-3 w-3" /> Gandakan
          </motion.button>
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={props.onClear} className={`${actionBtnCls} text-rose-600`} style={actionBtnStyle} title="Kosongkan wadah">
            <Trash2 className="h-3 w-3" />
          </motion.button>
        </div>
      </div>

      <div
        className="min-h-[92px] rounded-2xl p-3.5 flex flex-wrap items-center gap-2"
        style={{ backgroundColor: "var(--bg-surface)", border: "1px dashed var(--border-strong)" }}
      >
        <AnimatePresence mode="popLayout">
          {list.length === 0 ? (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm italic mx-auto"
              style={{ color: "var(--ink-muted)" }}
            >
              Kosong (∅)
            </motion.span>
          ) : (
            list.map((id, idx) => {
              const info = EXT_ITEMS.find((i) => i.id === id);
              const isDup = list.indexOf(id) !== idx;
              return (
                <motion.span
                  key={`${id}-${idx}`}
                  layout
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: isDup ? 0.6 : 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow-xs"
                  style={{
                    backgroundColor: info?.color ?? "#334155",
                    outline: isDup ? "2px dashed rgba(255,255,255,0.75)" : "none",
                  }}
                >
                  {getName(id)}
                  {isDup && <span className="text-[10px] opacity-90">(ulang)</span>}
                </motion.span>
              );
            })
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold" style={{ color: "var(--ink-muted)" }}>
          Klik untuk memasukkan / mengeluarkan:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXT_ITEMS.map((item) => {
            const active = unique.includes(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => props.onToggleItem(item.id)}
                className="rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all"
                style={{
                  backgroundColor: active ? item.color : "var(--bg-surface)",
                  color: active ? "#fff" : "var(--ink-primary)",
                  border: `1px solid ${active ? item.color : "var(--border-hairline)"}`,
                }}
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
