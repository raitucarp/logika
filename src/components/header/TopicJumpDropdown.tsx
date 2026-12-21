"use client";

import { find, map } from "lodash-es";
import React, { useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PiCaretDownBold } from "react-icons/pi";
import { match } from "ts-pattern";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { pill } from "@/components/ui/recipes";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import { joinClassNames } from "@/lib/class-names";
import navigationCopy from "@/data/copy/navigation.json";
import { topicJump as topicJumpStyles } from "./TopicJumpDropdown.styles";
import type { DropdownSection } from "@/data/catalog";
import type {
  DropdownTriggerProps,
  StatusBadgeProps,
  TopicJumpDropdownProps,
  TopicMenuProps,
  TopicRowProps,
} from "./topic-jump-dropdown-types";

const { placeholder, heading, liveBadge, soonBadge } = navigationCopy.topicDropdown;
const MENU_HIDDEN = { opacity: 0, y: 8, scale: 0.98 };
const MENU_SHOWN = { opacity: 1, y: 0, scale: 1 };
const MENU_LEAVING = { opacity: 0, y: 6, scale: 0.98 };

const CLASS_NAMES = {
  liveBadge: joinClassNames(pill({ tone: "secondary", size: "xs" }), "shrink-0 bg-secondary/16"),
  topicTitle: "font-medium leading-snug",
  lockedRow: topicJumpStyles.row({ state: "locked" }),
  activeTopic: "min-w-0 max-w-[230px] truncate",
  caret: "h-3.5 w-3.5 shrink-0 opacity-70",
} as const;
const MENU_ROLE = "menu";
const MENU_ITEM_ROLE = "menuitem";
const IS_LOCKED_ROW_DISABLED = true;

const whenLive = () => <span className={CLASS_NAMES.liveBadge}>{liveBadge}</span>;
const whenSoon = () => <span className={topicJumpStyles.soon()}>{soonBadge}</span>;

const StatusBadge = ({ isLive }: StatusBadgeProps) =>
  match(isLive).with(true, whenLive).with(false, whenSoon).exhaustive();

/** One topic: a link when open, a greyed row when not yet. */
function TopicRow({ item: { partTitle, chapterTitle, section }, currentSectionId, close }: TopicRowProps) {
  const isLive = section.status === "live";
  const isCurrent = section.id === currentSectionId;
  const rowContent = (
    <>
      <div>
        <div className={CLASS_NAMES.topicTitle}>{section.title}</div>
        <div className={topicJumpStyles.meta()}>{`${partTitle} · ${chapterTitle}`}</div>
      </div>
      <StatusBadge isLive={isLive} />
    </>
  );
  if (!isLive) {
    return (
      <div aria-disabled={IS_LOCKED_ROW_DISABLED} className={CLASS_NAMES.lockedRow}>
        {rowContent}
      </div>
    );
  }
  const sectionUrl = getSectionUrl(section);
  const rowClassName = topicJumpStyles.row({ state: isCurrent ? "current" : "live" });
  return (
    <AppLink href={sectionUrl} role={MENU_ITEM_ROLE} onClick={close} className={rowClassName}>
      {rowContent}
    </AppLink>
  );
}

/** The button that names the current topic and opens the menu. */
const DropdownTrigger = ({ isOpen, activeTopicLabel, onToggle }: DropdownTriggerProps) => (
  <button
    type={BUTTON_TYPE}
    aria-haspopup={MENU_ROLE}
    aria-expanded={isOpen}
    onClick={onToggle}
    className={topicJumpStyles.trigger()}
  >
    <span className={CLASS_NAMES.activeTopic}>{activeTopicLabel}</span>
    <PiCaretDownBold className={CLASS_NAMES.caret} />
  </button>
);

/** Every topic, open or not yet, in a list that fades in and out. */
function TopicMenu({ dropdownItems, currentSectionId, close }: TopicMenuProps) {
  const renderTopicRow = (item: DropdownSection) => (
    <TopicRow key={item.section.id} item={item} currentSectionId={currentSectionId} close={close} />
  );
  const topicRows = map(dropdownItems, renderTopicRow);
  return (
    <motion.div
      role={MENU_ROLE}
      initial={MENU_HIDDEN}
      animate={MENU_SHOWN}
      exit={MENU_LEAVING}
      className={topicJumpStyles.menu()}
    >
      <p className={topicJumpStyles.heading()}>{heading}</p>
      <div className={topicJumpStyles.list()}>{topicRows}</div>
    </motion.div>
  );
}

const toggleOpen = (wasOpen: boolean) => !wasOpen;

interface DropdownRootProps {
  readonly rootRef: React.RefObject<HTMLDivElement | null>;
  readonly children: React.ReactNode;
}

/** The box an outside press is measured against. */
const DropdownRoot = ({ rootRef, children }: DropdownRootProps) => (
  <div ref={rootRef} className={topicJumpStyles.root()}>
    {children}
  </div>
);

export function TopicJumpDropdown({ open: isOpen, setOpen, currentSectionId }: TopicJumpDropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dropdownItems = getAllSectionsForDropdown();
  const isCurrentSection = ({ section }: DropdownSection) => section.id === currentSectionId;
  const currentItem = find(dropdownItems, isCurrentSection);
  const activeTopicLabel = currentItem?.section.shortTitle || placeholder;
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const toggle = () => setOpen(toggleOpen);
  useDismissOnOutside(rootRef, isOpen, close);

  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? (
    <TopicMenu dropdownItems={dropdownItems} currentSectionId={currentSectionId} close={close} />
  ) : null;

  return (
    <DropdownRoot rootRef={rootRef}>
      <DropdownTrigger isOpen={isOpen} activeTopicLabel={activeTopicLabel} onToggle={toggle} />
      <AnimatePresence>{menu}</AnimatePresence>
    </DropdownRoot>
  );
}
