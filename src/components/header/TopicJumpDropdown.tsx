"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PiCaretDownBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";

export function TopicJumpDropdown({
  open,
  setOpen,
  currentSectionId,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentSectionId?: string;
}) {
  const router = useRouter();
  const dropdownItems = getAllSectionsForDropdown();
  const activeTopicLabel =
    dropdownItems.find((i) => i.section.id === currentSectionId)?.section.shortTitle ||
    "Pilih Topik";

  return (
    <div className="relative ml-1 shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
      >
        <span className="max-w-[230px] truncate">{activeTopicLabel}</span>
        <PiCaretDownBold className="h-3.5 w-3.5 shrink-0 opacity-70" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            className="absolute right-0 mt-2 w-80 rounded-2xl p-2 paper-card z-50"
          >
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Lompat ke Topik
            </p>
            <div className="max-h-72 overflow-y-auto space-y-1">
              {dropdownItems.map(({ partTitle, chapterTitle, section }) => {
                const isLive = section.status === "live";
                const isCurrent = section.id === currentSectionId;
                return (
                  <button
                    key={section.id}
                    type="button"
                    disabled={!isLive}
                    onClick={() => {
                      setOpen(false);
                      if (isLive) router.push(getSectionUrl(section));
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2 text-sm transition-colors flex items-center justify-between gap-2 ${
                      isLive ? "hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer" : "opacity-45 cursor-not-allowed"
                    }`}
                    style={isCurrent ? { backgroundColor: "color-mix(in srgb, var(--accent-primary) 12%, transparent)" } : undefined}
                  >
                    <div>
                      <div className="font-medium leading-snug">{section.title}</div>
                      <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                        {partTitle} · {chapterTitle}
                      </div>
                    </div>
                    {isLive ? (
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)", color: "var(--accent-secondary)" }}
                      >
                        Terbuka
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10px]" style={{ color: "var(--ink-muted)" }}>Segera</span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
