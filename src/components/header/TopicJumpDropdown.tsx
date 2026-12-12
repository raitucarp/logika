"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiCaretDownBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";

export function TopicJumpDropdown({
  open,
  setOpen,
  currentSectionId,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentSectionId?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dropdownItems = getAllSectionsForDropdown();
  const activeTopicLabel =
    dropdownItems.find((i) => i.section.id === currentSectionId)?.section.shortTitle ||
    navCopy.topicDropdown.placeholder;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <div ref={rootRef} className="relative ml-1 shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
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
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            className="absolute right-0 mt-2 w-80 rounded-2xl p-2 paper-card z-50"
          >
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              {navCopy.topicDropdown.heading}
            </p>
            <div className="max-h-72 overflow-y-auto space-y-1">
              {dropdownItems.map(({ partTitle, chapterTitle, section }) => {
                const isLive = section.status === "live";
                const isCurrent = section.id === currentSectionId;
                const rowContent = (
                  <>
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
                        {navCopy.topicDropdown.liveBadge}
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10px]" style={{ color: "var(--ink-muted)" }}>
                        {navCopy.topicDropdown.soonBadge}
                      </span>
                    )}
                  </>
                );

                if (!isLive) {
                  return (
                    <div
                      key={section.id}
                      aria-disabled="true"
                      className="w-full text-left rounded-xl px-3 py-2 text-sm flex items-center justify-between gap-2 opacity-45 cursor-not-allowed"
                    >
                      {rowContent}
                    </div>
                  );
                }

                return (
                  <AppLink
                    key={section.id}
                    href={getSectionUrl(section)}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="w-full text-left rounded-xl px-3 py-2 text-sm transition-colors flex items-center justify-between gap-2 hover:bg-black/5 dark:hover:bg-white/5"
                    style={isCurrent ? { backgroundColor: "color-mix(in srgb, var(--accent-primary) 12%, transparent)" } : undefined}
                  >
                    {rowContent}
                  </AppLink>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
