"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { constant, groupBy, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import pagesCopy from "@/data/copy/pages.json";
import { scopeMenu as scopeMenuStyles } from "./ScopeMenu.styles";
import type { TopicScope } from "./topicData";

const { menuLabel, menuHeading, soonBadge } = pagesCopy.home.topics;
const MENU_ROLE = "menu";
const MENU_ITEM_ROLE = "menuitemradio";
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

const whenCurrent = () => <PiCheckBold className={ICON_SIZES.sm} />;
const whenNotLive = () => <span className={scopeMenuStyles.badge()}>{soonBadge}</span>;

interface ScopeMarkProps {
  readonly isCurrent: boolean;
  readonly isLive: boolean;
}

/** A tick on the current chapter, a "soon" badge on one not yet published, nothing otherwise. */
const ScopeMark = ({ isCurrent, isLive }: ScopeMarkProps) =>
  match({ isCurrent, isLive })
    .with({ isCurrent: true }, whenCurrent)
    .with({ isLive: false }, whenNotLive)
    .otherwise(constant(null));

interface GroupHeadingProps {
  readonly group: string;
}

function GroupHeading({ group }: GroupHeadingProps) {
  if (!group) return null;
  return <p className={scopeMenuStyles.group()}>{group}</p>;
}

interface ScopeGroupProps {
  readonly group: string;
  readonly scopes: TopicScope[];
  readonly currentKey: string;
  readonly pick: (key: string) => void;
}

function ScopeGroup({ group, scopes, currentKey, pick }: ScopeGroupProps) {
  const renderScopeItem = ({ key, live: isLive, menuLabel: scopeLabel }: TopicScope) => {
    const isCurrent = key === currentKey;
    const handlePick = () => pick(key);
    return (
      <button
        key={key}
        type={BUTTON_TYPE}
        role={MENU_ITEM_ROLE}
        aria-checked={isCurrent}
        onClick={handlePick}
        className={scopeMenuStyles.item({ current: isCurrent, live: isLive })}
      >
        <span>{scopeLabel}</span>
        <ScopeMark isCurrent={isCurrent} isLive={isLive} />
      </button>
    );
  };
  const scopeItems = scopes.map(renderScopeItem);
  return (
    <div>
      <GroupHeading group={group} />
      {scopeItems}
    </div>
  );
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
  const scopeGroups = toPairs(groupBy(scopes, "group")).map(renderScopeGroup);
  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? (
    <motion.div role={MENU_ROLE} {...MENU_MOTION} className={scopeMenuStyles.menu()}>
      <p className={scopeMenuStyles.heading()}>{menuHeading}</p>
      <div className={scopeMenuStyles.list()}>{scopeGroups}</div>
    </motion.div>
  ) : null;

  return (
    <div ref={rootRef} className={scopeMenuStyles.root()}>
      <ScopeTrigger label={current.label} isOpen={isOpen} onPress={toggle} />
      <AnimatePresence>{menu}</AnimatePresence>
    </div>
  );
}
