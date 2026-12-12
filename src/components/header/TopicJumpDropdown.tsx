"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiCaretDownBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { pill } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { topicJump as s } from "./TopicJumpDropdown.styles";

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
    <div ref={rootRef} className={s.root()}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={s.trigger()}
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
            className={s.menu()}
          >
            <p className={s.heading()}>
              {navCopy.topicDropdown.heading}
            </p>
            <div className={s.list()}>
              {dropdownItems.map(({ partTitle, chapterTitle, section }) => {
                const isLive = section.status === "live";
                const isCurrent = section.id === currentSectionId;
                const rowContent = (
                  <>
                    <div>
                      <div className="font-medium leading-snug">{section.title}</div>
                      <div className={s.meta()}>
                        {partTitle} · {chapterTitle}
                      </div>
                    </div>
                    {isLive ? (
                      <span className={cn(pill({ tone: "secondary", size: "xs" }), "shrink-0 bg-secondary/16")}>
                        {navCopy.topicDropdown.liveBadge}
                      </span>
                    ) : (
                      <span className={s.soon()}>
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
                      className={s.row({ state: "locked" })}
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
                    className={s.row({ state: isCurrent ? "current" : "live" })}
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
