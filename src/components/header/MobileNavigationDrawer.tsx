"use client";

import { filter, map } from "lodash-es";
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { PiXBold } from "react-icons/pi";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { RouteIcon } from "@/components/navigation/RouteIcon";
import navigationCopy from "@/data/copy/navigation.json";
import { mobileNavigation as otherMobileNavigation } from "./MobileNavigationDrawer.styles";
import type { DropdownSection } from "@/data/catalog";
import { heading } from "@/components/ui/recipes";
import { PreviewBadge } from "@/components/preview/PreviewMarks";
import { isSectionPreview } from "@/data/section-preview";

interface RenderPrimaryLinkItemInput {
  href: string;
  label: string;
}

const { title, closeAria, primaryLinks, liveTopicsHeading } = navigationCopy.mobileDrawer;
const BACKDROP_HIDDEN = { opacity: 0 };
const BACKDROP_SHOWN = { opacity: 1 };
const PANEL_HIDDEN = { x: "-100%" };
const PANEL_SHOWN = { x: 0 };
const PANEL_SPRING = { type: "spring", damping: 28, stiffness: 280 } as const;

const TITLE_CLASS_NAME = heading({ level: "xl" });
const PRIMARY_LINKS_CLASS_NAME = "mt-5 space-y-2";
const TOPIC_ICON_SIZE = "small";

interface MobileNavigationDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

interface DrawerPartProps {
  readonly onClose: () => void;
}

const DrawerHeader = ({ onClose }: DrawerPartProps) => (
  <div className={otherMobileNavigation.header()}>
    <span className={TITLE_CLASS_NAME}>{title}</span>
    <button type={BUTTON_TYPE} aria-label={closeAria} onClick={onClose} className={otherMobileNavigation.close()}>
      <PiXBold className={ICON_SIZES.lg} />
    </button>
  </div>
);

const isLive = ({ section }: DropdownSection) => section.status === "live";

/** The drawer itself: the backdrop and the sliding panel of site links and open topics. */
function DrawerPanel({ onClose }: DrawerPartProps) {
  const liveItems = filter(getAllSectionsForDropdown(), isLive);
  const renderPrimaryLinkItem = ({ href, label }: RenderPrimaryLinkItemInput) => (
    <AppLink key={href} href={href} onClick={onClose} className={otherMobileNavigation.primaryLink()}>
      <RouteIcon href={href} />
      {label}
    </AppLink>
  );
  const primaryLinkItems = map(primaryLinks, renderPrimaryLinkItem);
  const renderTopicLink = ({ section }: DropdownSection) => {
    const { id, title: sectionTitle } = section;
    const sectionUrl = getSectionUrl(section);
    const isPreview = isSectionPreview(section);
    return (
      <AppLink key={id} href={sectionUrl} onClick={onClose} className={otherMobileNavigation.topicLink()}>
        <RouteIcon href={sectionUrl} size={TOPIC_ICON_SIZE} />
        {sectionTitle} <PreviewBadge isPreview={isPreview} />
      </AppLink>
    );
  };
  const topicLinks = map(liveItems, renderTopicLink);
  return (
    <>
      <motion.div
        initial={BACKDROP_HIDDEN}
        animate={BACKDROP_SHOWN}
        exit={BACKDROP_HIDDEN}
        onClick={onClose}
        className={otherMobileNavigation.backdrop()}
      />
      <motion.aside
        initial={PANEL_HIDDEN}
        animate={PANEL_SHOWN}
        exit={PANEL_HIDDEN}
        transition={PANEL_SPRING}
        className={otherMobileNavigation.panel()}
      >
        <DrawerHeader onClose={onClose} />
        <div className={PRIMARY_LINKS_CLASS_NAME}>{primaryLinkItems}</div>
        <div className={otherMobileNavigation.topics()}>
          <div className={otherMobileNavigation.topicsHeading()}>{liveTopicsHeading}</div>
          {topicLinks}
        </div>
      </motion.aside>
    </>
  );
}

export function MobileNavigationDrawer({ open: isOpen, onClose }: MobileNavigationDrawerProps) {
  // AnimatePresence animates the exit of its direct child, so the panel itself must come and go here.
  const drawerPanel = isOpen ? <DrawerPanel onClose={onClose} /> : null;
  return <AnimatePresence>{drawerPanel}</AnimatePresence>;
}
