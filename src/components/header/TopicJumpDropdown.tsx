"use client";

import React, { useEffect, useRef, type RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PiCaretDownBold } from "react-icons/pi";
import { match } from "ts-pattern";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { pill } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { topicJump as s } from "./TopicJumpDropdown.styles";

const { placeholder, heading, liveBadge, soonBadge } = navCopy.topicDropdown;
const MENU_HIDDEN = { opacity: 0, y: 8, scale: 0.98 };
const MENU_SHOWN = { opacity: 1, y: 0, scale: 1 };
const MENU_LEAVING = { opacity: 0, y: 6, scale: 0.98 };

type DropdownItem = ReturnType<typeof getAllSectionsForDropdown>[number];

/** Closes the menu on a press outside it or on Escape, while it is open. */
function useDismissOnOutside(rootRef: RefObject<HTMLDivElement | null>, isOpen: boolean, close: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = ({ target }: PointerEvent) => {
      const { current: root } = rootRef;
      const isOutside = root !== null && target instanceof Node && !root.contains(target);
      if (isOutside) close();
    };
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [rootRef, isOpen, close]);
}

const StatusBadge = ({ isLive }: { readonly isLive: boolean }) =>
  match(isLive)
    .with(true, () => <span className={cn(pill({ tone: "secondary", size: "xs" }), "shrink-0 bg-secondary/16")}>{liveBadge}</span>)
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
        <div className="font-medium leading-snug">{section.title}</div>
        <div className={s.meta()}>{`${partTitle} · ${chapterTitle}`}</div>
      </div>
      <StatusBadge isLive={isLive} />
    </>
  );
  if (!isLive) {
    return (
      <div aria-disabled="true" className={s.row({ state: "locked" })}>
        {rowContent}
      </div>
    );
  }
  const sectionUrl = getSectionUrl(section);
  const rowClassName = s.row({ state: isCurrent ? "current" : "live" });
  return (
    <AppLink href={sectionUrl} role="menuitem" onClick={close} className={rowClassName}>
      {rowContent}
    </AppLink>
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

  const topicRows = dropdownItems.map((item) => (
    <TopicRow key={item.section.id} item={item} currentSectionId={currentSectionId} close={close} />
  ));
  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? (
    <motion.div role="menu" initial={MENU_HIDDEN} animate={MENU_SHOWN} exit={MENU_LEAVING} className={s.menu()}>
      <p className={s.heading()}>{heading}</p>
      <div className={s.list()}>{topicRows}</div>
    </motion.div>
  ) : null;

  return (
    <div ref={rootRef} className={s.root()}>
      <button type="button" aria-haspopup="menu" aria-expanded={isOpen} onClick={toggle} className={s.trigger()}>
        <span className="max-w-[230px] truncate">{activeTopicLabel}</span>
        <PiCaretDownBold className="h-3.5 w-3.5 shrink-0 opacity-70" />
      </button>
      <AnimatePresence>{menu}</AnimatePresence>
    </div>
  );
}
