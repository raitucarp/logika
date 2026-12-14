"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { groupBy } from "lodash-es";
import { PiCaretDownBold, PiCheckBold } from "react-icons/pi";
import pagesCopy from "@/data/copy/pages.json";
import { scopeMenu as s } from "./ScopeMenu.styles";
import type { TopicScope } from "./topicData";

const copy = pagesCopy.home.topics;

interface Props {
  scopes: TopicScope[];
  current: TopicScope;
  onPick: (key: string) => void;
}

/** The chapter picker inside the eyebrow: every chapter of every stage, in textbook order. */
export function ScopeMenu({ scopes, current, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => root.current?.contains(e.target as Node) || setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const groups = Object.entries(groupBy(scopes, "group"));
  const pick = (key: string) => {
    onPick(key);
    setOpen(false);
  };
  return (
    <div ref={root} className={s.root()}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={copy.menuLabel} onClick={() => setOpen((v) => !v)} className={s.trigger()}>
        {current.label}
        <PiCaretDownBold className="h-3 w-3 opacity-70" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className={s.menu()}>
            <p className={s.heading()}>{copy.menuHeading}</p>
            <div className={s.list()}>
              {groups.map(([group, items]) => (
                <div key={group || "all"}>
                  {group && <p className={s.group()}>{group}</p>}
                  {items.map((scope) => (
                    <button
                      key={scope.key}
                      type="button"
                      role="menuitemradio"
                      aria-checked={scope.key === current.key}
                      onClick={() => pick(scope.key)}
                      className={s.item({ current: scope.key === current.key, live: scope.live })}
                    >
                      <span>{scope.menuLabel}</span>
                      {scope.key === current.key ? <PiCheckBold className="h-3.5 w-3.5" /> : !scope.live && <span className={s.badge()}>{copy.soonBadge}</span>}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
