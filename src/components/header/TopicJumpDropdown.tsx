"use client";

import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiCaretDownBold } from "react-icons/pi";
import { match } from "ts-pattern";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { pill } from "@/components/ui/recipes";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { topicJump as s } from "./TopicJumpDropdown.styles";

const { placeholder, heading, liveBadge, soonBadge } = navCopy.topicDropdown;
const MENU_HIDDEN = { opacity: 0, y: 8, scale: 0.98 };
const MENU_SHOWN = { opacity: 1, y: 0, scale: 1 };
const MENU_LEAVING = { opacity: 0, y: 6, scale: 0.98 };

const CLASS_NAMES = {
  liveBadge: cn(pill({ tone: "secondary", size: "xs" }), "shrink-0 bg-secondary/16"),
  topicTitle: "font-medium leading-snug",
  lockedRow: s.row({ state: "locked" }),
  activeTopic: "min-w-0 max-w-[230px] truncate",
  caret: "h-3.5 w-3.5 shrink-0 opacity-70",
} as const;
const MENU_ROLE = "menu";
const MENU_ITEM_ROLE = "menuitem";
const IS_LOCKED_ROW_DISABLED = true;

type DropdownItem = ReturnType<typeof getAllSectionsForDropdown>[number];

const StatusBadge = ({ isLive }: { readonly isLive: boolean }) =>
  match(isLive)
    .with(true, () => <span className={CLASS_NAMES.liveBadge}>{liveBadge}</span>)
    .with(false, () => <span className={s.soon()}>{soonBadge}</span>)
    .exhaustive();

interface TopicRowProps {
  readonly item: DropdownItem;
  readonly currentSectionId?: string;
  readonly close: () => void;
}

/** One topic: a link when open, a greyed row when not yet. */
function TopicRow({ item: { partTitle, chapterTitle, section }, currentSectionId, close }: TopicRowProps) {
  const isLive = section.status === "live";
  const isCurrent = section.id === currentSectionId;
  const rowContent = (
    <>
      <div>
        <div className={CLASS_NAMES.topicTitle}>{section.title}</div>
        <div className={s.meta()}>{`${partTitle} · ${chapterTitle}`}</div>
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
  const rowClassName = s.row({ state: isCurrent ? "current" : "live" });
  return (
    <AppLink href={sectionUrl} role={MENU_ITEM_ROLE} onClick={close} className={rowClassName}>
      {rowContent}
    </AppLink>
  );
}

interface DropdownTriggerProps {
  readonly isOpen: boolean;
  readonly activeTopicLabel: string;
  readonly onToggle: () => void;
}

/** The button that names the current topic and opens the menu. */
const DropdownTrigger = ({ isOpen, activeTopicLabel, onToggle }: DropdownTriggerProps) => (
  <button type={BUTTON_TYPE} aria-haspopup={MENU_ROLE} aria-expanded={isOpen} onClick={onToggle} className={s.trigger()}>
    <span className={CLASS_NAMES.activeTopic}>{activeTopicLabel}</span>
    <PiCaretDownBold className={CLASS_NAMES.caret} />
  </button>
);

interface TopicMenuProps {
  readonly dropdownItems: readonly DropdownItem[];
  readonly currentSectionId?: string;
  readonly close: () => void;
}

/** Every topic, open or not yet, in a list that fades in and out. */
function TopicMenu({ dropdownItems, currentSectionId, close }: TopicMenuProps) {
  const topicRows = dropdownItems.map((item) => (
    <TopicRow key={item.section.id} item={item} currentSectionId={currentSectionId} close={close} />
  ));
  return (
    <motion.div role={MENU_ROLE} initial={MENU_HIDDEN} animate={MENU_SHOWN} exit={MENU_LEAVING} className={s.menu()}>
      <p className={s.heading()}>{heading}</p>
      <div className={s.list()}>{topicRows}</div>
    </motion.div>
  );
}

interface TopicJumpDropdownProps {
  readonly open: boolean;
  readonly setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  readonly currentSectionId?: string;
}

export function TopicJumpDropdown({ open: isOpen, setOpen, currentSectionId }: TopicJumpDropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dropdownItems = getAllSectionsForDropdown();
  const currentItem = dropdownItems.find(({ section }) => section.id === currentSectionId);
  const activeTopicLabel = currentItem?.section.shortTitle || placeholder;
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const toggle = () => setOpen((wasOpen) => !wasOpen);
  useDismissOnOutside(rootRef, isOpen, close);

  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? <TopicMenu dropdownItems={dropdownItems} currentSectionId={currentSectionId} close={close} /> : null;

  return (
    <div ref={rootRef} className={s.root()}>
      <DropdownTrigger isOpen={isOpen} activeTopicLabel={activeTopicLabel} onToggle={toggle} />
      <AnimatePresence>{menu}</AnimatePresence>
    </div>
  );
}
