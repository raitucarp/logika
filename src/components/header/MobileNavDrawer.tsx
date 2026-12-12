"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiXBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";

export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const liveItems = getAllSectionsForDropdown().filter((i) => i.section.status === "live");

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-72 overflow-y-auto p-6 shadow-2xl lg:hidden"
            style={{ backgroundColor: "var(--bg-surface)", borderRight: "1px solid var(--border-hairline)" }}
          >
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <span className="font-display text-xl font-bold">{navCopy.mobileDrawer.title}</span>
              <button
                type="button"
                aria-label={navCopy.mobileDrawer.closeAria}
                onClick={onClose}
                className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <PiXBold className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-2">
              {navCopy.mobileDrawer.primaryLinks.map((link) => (
                <AppLink
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset"
                >
                  {link.label}
                </AppLink>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t space-y-2" style={{ borderColor: "var(--border-hairline)" }}>
              <div className="text-[11px] font-semibold uppercase tracking-wider px-1" style={{ color: "var(--ink-muted)" }}>
                {navCopy.mobileDrawer.liveTopicsHeading}
              </div>
              {liveItems.map(({ section }) => (
                <AppLink
                  key={section.id}
                  href={getSectionUrl(section)}
                  onClick={onClose}
                  className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {section.title}
                </AppLink>
              ))}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
