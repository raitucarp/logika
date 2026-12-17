"use client";

import React, { useMemo, useState } from "react";
import { countBy, sortBy } from "lodash-es";
import { GiTrophyCup } from "react-icons/gi";
import { chip, surface, text } from "@/components/ui/recipes";
import { BADGE_CATEGORIES, BADGE_DEFINITIONS, RARITIES } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { BadgeCard, badgeState } from "./BadgeCard";
import { badgesGallery as s } from "./BadgesGallery.styles";

const { badges: t } = skilltreeCopy;
const RARITY_RANK = Object.fromEntries(RARITIES.map((r, i) => [r.id, i]));
const STATE_RANK = { earned: 0, open: 1, waiting: 2 } as const;

/** Every badge across OpenLogic, by category: earned first, then reachable now, then waiting for content. */
export function BadgesGallery({ unlockedBadges }: { unlockedBadges: readonly string[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [earnedOnly, setEarnedOnly] = useState(false);
  const earned = useMemo(() => new Set(unlockedBadges), [unlockedBadges]);
  const known = BADGE_DEFINITIONS.filter((b) => earned.has(b.id)).length;
  const perCategory = countBy(BADGE_DEFINITIONS.filter((b) => earned.has(b.id)), "category");
  const totals = countBy(BADGE_DEFINITIONS, "category");

  const shown = sortBy(
    BADGE_DEFINITIONS.filter((b) => (!category || b.category === category) && (!earnedOnly || earned.has(b.id))),
    [(b) => STATE_RANK[badgeState(b, earned.has(b.id))], (b) => RARITY_RANK[b.rarity.id]]
  );
  const current = BADGE_CATEGORIES.find((c) => c.id === category);

  return (
    <div className={surface({ padding: "lg" })}>
      <div className={s.header()}>
        <GiTrophyCup className="h-5 w-5 text-gold" />
        <h2 className="font-display text-2xl font-bold">
          {t.heading} ({known}/{BADGE_DEFINITIONS.length})
        </h2>
      </div>
      <p className={text({ size: "md", className: "max-w-3xl" })}>{t.lead}</p>

      <div className={s.tabs()}>
        <button type="button" className={chip({ active: category === null })} onClick={() => setCategory(null)}>
          {t.all}
        </button>
        {BADGE_CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={chip({ active: category === c.id })} onClick={() => setCategory(c.id)}>
            {c.name} {perCategory[c.id] ?? 0}/{totals[c.id] ?? 0}
          </button>
        ))}
        <button type="button" className={chip({ active: earnedOnly })} aria-pressed={earnedOnly} onClick={() => setEarnedOnly((v) => !v)}>
          {t.earnedOnly}
        </button>
      </div>
      {current && <p className={s.categoryLead()}>{current.description}</p>}

      <div className={s.grid()}>
        {shown.map((b) => (
          <BadgeCard key={b.id} badge={b} earned={earned.has(b.id)} />
        ))}
      </div>
    </div>
  );
}
