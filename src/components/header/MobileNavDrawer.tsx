"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiXBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { mobileNav as s } from "./MobileNavDrawer.styles";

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
            className={s.backdrop()}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className={s.panel()}
          >
            <div className={s.header()}>
              <span className="font-display text-xl font-bold">{navCopy.mobileDrawer.title}</span>
              <button
                type="button"
                aria-label={navCopy.mobileDrawer.closeAria}
                onClick={onClose}
                className={s.close()}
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
                  className={s.primaryLink()}
                >
                  {link.label}
                </AppLink>
              ))}
            </div>
            <div className={s.topics()}>
              <div className={s.topicsHeading()}>
                {navCopy.mobileDrawer.liveTopicsHeading}
              </div>
              {liveItems.map(({ section }) => (
                <AppLink
                  key={section.id}
                  href={getSectionUrl(section)}
                  onClick={onClose}
                  className={s.topicLink()}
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
