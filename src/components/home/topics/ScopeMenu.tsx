"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { groupBy, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import pagesCopy from "@/data/copy/pages.json";
import { scopeMenu as s } from "./ScopeMenu.styles";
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

/** A tick on the current chapter, a "soon" badge on one not yet published, nothing otherwise. */
const ScopeMark = ({ isCurrent, isLive }: { readonly isCurrent: boolean; readonly isLive: boolean }) =>
  match({ isCurrent, isLive })
    .with({ isCurrent: true }, () => <PiCheckBold className={ICON_SIZES.sm} />)
    .with({ isLive: false }, () => <span className={s.badge()}>{soonBadge}</span>)
    .otherwise(() => null);

function GroupHeading({ group }: { readonly group: string }) {
  if (!group) return null;
  return <p className={s.group()}>{group}</p>;
}

interface ScopeGroupProps {
  readonly group: string;
  readonly scopes: TopicScope[];
  readonly currentKey: string;
  readonly pick: (key: string) => void;
}

function ScopeGroup({ group, scopes, currentKey, pick }: ScopeGroupProps) {
  const scopeItems = scopes.map(({ key, live: isLive, menuLabel: scopeLabel }) => {
    const isCurrent = key === currentKey;
    const handlePick = () => pick(key);
    return (
      <button
        key={key}
        type={BUTTON_TYPE}
        role={MENU_ITEM_ROLE}
        aria-checked={isCurrent}
        onClick={handlePick}
        className={s.item({ current: isCurrent, live: isLive })}
      >
        <span>{scopeLabel}</span>
        <ScopeMark isCurrent={isCurrent} isLive={isLive} />
      </button>
    );
  });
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
    className={s.trigger()}
  >
    {label}
    <PiCaretDownBold className={CARET_CLASS_NAME} />
  </button>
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
  const toggle = () => setOpen((wasOpen) => !wasOpen);
  const scopeGroups = toPairs(groupBy(scopes, "group")).map(([group, groupScopes]) => (
    <ScopeGroup key={group} group={group} scopes={groupScopes} currentKey={current.key} pick={pick} />
  ));
  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? (
    <motion.div role={MENU_ROLE} {...MENU_MOTION} className={s.menu()}>
      <p className={s.heading()}>{menuHeading}</p>
      <div className={s.list()}>{scopeGroups}</div>
    </motion.div>
  ) : null;

  return (
    <div ref={rootRef} className={s.root()}>
      <ScopeTrigger label={current.label} isOpen={isOpen} onPress={toggle} />
      <AnimatePresence>{menu}</AnimatePresence>
    </div>
  );
}
