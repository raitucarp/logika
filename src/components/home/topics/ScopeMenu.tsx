"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { groupBy, toPairs, map } from "lodash-es";
import { PiCaretDownBold } from "react-icons/pi";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import pagesCopy from "@/data/copy/pages.json";
import { ScopeGroup } from "./ScopeGroup";
import { scopeMenu as scopeMenuStyles } from "./ScopeMenu.styles";
import type { TopicScope } from "./topicData";

const { menuLabel, menuHeading } = pagesCopy.home.topics;
const MENU_ROLE = "menu";
const CARET_CLASS_NAME = "h-3 w-3 opacity-70";
/** The menu rises a little as it appears, and sinks back as it leaves. */
const MENU_MOTION = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
} as const;

interface Props {
  readonly scopes: TopicScope[];
  readonly current: TopicScope;
  readonly onPick: (key: string) => void;
}

interface ScopeTriggerProps {
  readonly label: string;
  readonly isOpen: boolean;
  readonly onPress: () => void;
}

const ScopeTrigger = ({ label, isOpen, onPress }: ScopeTriggerProps) => (
  <button
    type={BUTTON_TYPE}
    aria-haspopup={MENU_ROLE}
    aria-expanded={isOpen}
    aria-label={menuLabel}
    onClick={onPress}
    className={scopeMenuStyles.trigger()}
  >
    {label}
    <PiCaretDownBold className={CARET_CLASS_NAME} />
  </button>
);

const toggleOpen = (wasOpen: boolean) => !wasOpen;

interface MenuPanelProps {
  readonly children: React.ReactNode;
}

/** The open list of chapters, under its heading; it fades and slides as it comes and goes. */
const ScopeMenuPanel = ({ children }: MenuPanelProps) => (
  <motion.div role={MENU_ROLE} {...MENU_MOTION} className={scopeMenuStyles.menu()}>
    <p className={scopeMenuStyles.heading()}>{menuHeading}</p>
    <div className={scopeMenuStyles.list()}>{children}</div>
  </motion.div>
);

interface MenuRootProps extends MenuPanelProps {
  readonly rootRef: React.RefObject<HTMLDivElement | null>;
}

const ScopeMenuRoot = ({ rootRef, children }: MenuRootProps) => (
  <div ref={rootRef} className={scopeMenuStyles.root()}>
    {children}
  </div>
);

/** The chapter picker inside the eyebrow: every chapter of every stage, in textbook order. */
export function ScopeMenu({ scopes, current, onPick }: Props) {
  const [isOpen, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissOnOutside(rootRef, isOpen, close);

  const pick = (key: string) => {
    onPick(key);
    close();
  };
  const toggle = () => setOpen(toggleOpen);
  const renderScopeGroup = ([group, groupScopes]: [string, TopicScope[]]) => (
    <ScopeGroup key={group} group={group} scopes={groupScopes} currentKey={current.key} pick={pick} />
  );
  const scopeGroups = map(toPairs(groupBy(scopes, "group")), renderScopeGroup);
  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? <ScopeMenuPanel>{scopeGroups}</ScopeMenuPanel> : null;

  return (
    <ScopeMenuRoot rootRef={rootRef}>
      <ScopeTrigger label={current.label} isOpen={isOpen} onPress={toggle} />
      <AnimatePresence>{menu}</AnimatePresence>
    </ScopeMenuRoot>
  );
}
