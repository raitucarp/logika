"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiXBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { mobileNav as s } from "./MobileNavDrawer.styles";

const { title, closeAria, primaryLinks, liveTopicsHeading } = navCopy.mobileDrawer;
const BACKDROP_HIDDEN = { opacity: 0 };
const BACKDROP_SHOWN = { opacity: 1 };
const PANEL_HIDDEN = { x: "-100%" };
const PANEL_SHOWN = { x: 0 };
const PANEL_SPRING = { type: "spring", damping: 28, stiffness: 280 } as const;

const TITLE_CLASS_NAME = "font-display text-xl font-bold";
const PRIMARY_LINKS_CLASS_NAME = "mt-5 space-y-2";

interface MobileNavDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

interface DrawerPartProps {
  readonly onClose: () => void;
}

const DrawerHeader = ({ onClose }: DrawerPartProps) => (
  <div className={s.header()}>
    <span className={TITLE_CLASS_NAME}>{title}</span>
    <button type={BUTTON_TYPE} aria-label={closeAria} onClick={onClose} className={s.close()}>
      <PiXBold className={ICON_SIZES.lg} />
    </button>
  </div>
);

/** The drawer itself: the backdrop and the sliding panel of site links and open topics. */
function DrawerPanel({ onClose }: DrawerPartProps) {
  const liveItems = getAllSectionsForDropdown().filter(({ section }) => section.status === "live");
  const primaryLinkItems = primaryLinks.map(({ href, label }) => (
    <AppLink key={href} href={href} onClick={onClose} className={s.primaryLink()}>
      {label}
    </AppLink>
  ));
  const topicLinks = liveItems.map(({ section }) => {
    const { id, title: sectionTitle } = section;
    const sectionUrl = getSectionUrl(section);
    return (
      <AppLink key={id} href={sectionUrl} onClick={onClose} className={s.topicLink()}>
        {sectionTitle}
      </AppLink>
    );
  });
  return (
    <>
      <motion.div
        initial={BACKDROP_HIDDEN}
        animate={BACKDROP_SHOWN}
        exit={BACKDROP_HIDDEN}
        onClick={onClose}
        className={s.backdrop()}
      />
      <motion.aside
        initial={PANEL_HIDDEN}
        animate={PANEL_SHOWN}
        exit={PANEL_HIDDEN}
        transition={PANEL_SPRING}
        className={s.panel()}
      >
        <DrawerHeader onClose={onClose} />
        <div className={PRIMARY_LINKS_CLASS_NAME}>{primaryLinkItems}</div>
        <div className={s.topics()}>
          <div className={s.topicsHeading()}>{liveTopicsHeading}</div>
          {topicLinks}
        </div>
      </motion.aside>
    </>
  );
}

export function MobileNavDrawer({ open: isOpen, onClose }: MobileNavDrawerProps) {
  // AnimatePresence animates the exit of its direct child, so the panel itself must come and go here.
  const drawerPanel = isOpen ? <DrawerPanel onClose={onClose} /> : null;
  return <AnimatePresence>{drawerPanel}</AnimatePresence>;
}
