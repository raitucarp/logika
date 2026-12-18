"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { groupBy, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import { useDismissOnOutside } from "@/components/ui/useDismissOnOutside";
import pagesCopy from "@/data/copy/pages.json";
import { scopeMenu as s } from "./ScopeMenu.styles";
import type { TopicScope } from "./topicData";

const { menuLabel, menuHeading, soonBadge } = pagesCopy.home.topics;
const MENU_HIDDEN = { opacity: 0, y: 6 };
const MENU_SHOWN = { opacity: 1, y: 0 };
const MENU_LEAVING = { opacity: 0, y: 4 };

interface Props {
  readonly scopes: TopicScope[];
  readonly current: TopicScope;
  readonly onPick: (key: string) => void;
}

/** A tick on the current chapter, a "soon" badge on one not yet published, nothing otherwise. */
const ScopeMark = ({ isCurrent, isLive }: { readonly isCurrent: boolean; readonly isLive: boolean }) =>
  match({ isCurrent, isLive })
    .with({ isCurrent: true }, () => <PiCheckBold className="h-3.5 w-3.5" />)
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
        type="button"
        role="menuitemradio"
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
    <ScopeGroup key={group || "all"} group={group} scopes={groupScopes} currentKey={current.key} pick={pick} />
  ));
  // AnimatePresence animates the exit of its direct child, so the menu itself must come and go here.
  const menu = isOpen ? (
    <motion.div role="menu" initial={MENU_HIDDEN} animate={MENU_SHOWN} exit={MENU_LEAVING} className={s.menu()}>
      <p className={s.heading()}>{menuHeading}</p>
      <div className={s.list()}>{scopeGroups}</div>
    </motion.div>
  ) : null;

  return (
    <div ref={rootRef} className={s.root()}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={menuLabel}
        onClick={toggle}
        className={s.trigger()}
      >
        {current.label}
        <PiCaretDownBold className="h-3 w-3 opacity-70" />
      </button>
      <AnimatePresence>{menu}</AnimatePresence>
    </div>
  );
}
