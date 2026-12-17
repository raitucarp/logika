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
const RARITY_RANK = Object.fromEntries(RARITIES.map(({ id }, rarityIndex) => [id, rarityIndex]));
const STATE_RANK = { earned: 0, open: 1, waiting: 2 } as const;

type BadgeDefinitionItem = (typeof BADGE_DEFINITIONS)[number];

/** The gallery's two filters: a category (or all) and whether to show only earned badges. */
function useBadgeFilters(unlockedBadges: readonly string[]) {
  const [category, setCategory] = useState<string | null>(null);
  const [isEarnedOnly, setEarnedOnly] = useState(false);
  const earnedIds = useMemo(() => new Set(unlockedBadges), [unlockedBadges]);
  const isEarned = ({ id }: BadgeDefinitionItem) => earnedIds.has(id);
  const isShown = (badge: BadgeDefinitionItem) =>
    (!category || badge.category === category) && (!isEarnedOnly || isEarned(badge));
  const stateRankOf = (badge: BadgeDefinitionItem) => STATE_RANK[badgeState(badge, isEarned(badge))];
  const rarityRankOf = ({ rarity }: BadgeDefinitionItem) => RARITY_RANK[rarity.id];
  const shownBadges = sortBy(BADGE_DEFINITIONS.filter(isShown), [stateRankOf, rarityRankOf]);
  const toggleEarnedOnly = () => setEarnedOnly((wasEarnedOnly) => !wasEarnedOnly);
  return { category, setCategory, isEarnedOnly, toggleEarnedOnly, isEarned, shownBadges };
}

/** The chosen category's description, when one is chosen. */
function CategoryLead({ categoryId }: { readonly categoryId: string | null }) {
  const chosenCategory = BADGE_CATEGORIES.find(({ id }) => id === categoryId);
  if (!chosenCategory) return null;
  return <p className={s.categoryLead()}>{chosenCategory.description}</p>;
}

/** Every badge across OpenLogic, by category: earned first, then reachable now, then waiting for content. */
export function BadgesGallery({ unlockedBadges }: { readonly unlockedBadges: readonly string[] }) {
  const { category, setCategory, isEarnedOnly, toggleEarnedOnly, isEarned, shownBadges } = useBadgeFilters(unlockedBadges);
  const earnedBadges = BADGE_DEFINITIONS.filter(isEarned);
  const earnedPerCategory = countBy(earnedBadges, "category");
  const totalPerCategory = countBy(BADGE_DEFINITIONS, "category");
  const headingLine = `${t.heading} (${earnedBadges.length}/${BADGE_DEFINITIONS.length})`;
  const showAll = () => setCategory(null);

  const categoryTabs = BADGE_CATEGORIES.map(({ id, name }) => {
    const tabLabel = `${name} ${earnedPerCategory[id] ?? 0}/${totalPerCategory[id] ?? 0}`;
    const showCategory = () => setCategory(id);
    return (
      <button key={id} type="button" className={chip({ active: category === id })} onClick={showCategory}>
        {tabLabel}
      </button>
    );
  });
  const badgeCards = shownBadges.map((badge) => <BadgeCard key={badge.id} badge={badge} earned={isEarned(badge)} />);

  return (
    <div className={surface({ padding: "lg" })}>
      <div className={s.header()}>
        <GiTrophyCup className="h-5 w-5 text-gold" />
        <h2 className="font-display text-2xl font-bold">{headingLine}</h2>
      </div>
      <p className={text({ size: "md", className: "max-w-3xl" })}>{t.lead}</p>

      <div className={s.tabs()}>
        <button type="button" className={chip({ active: category === null })} onClick={showAll}>
          {t.all}
        </button>
        {categoryTabs}
        <button type="button" className={chip({ active: isEarnedOnly })} aria-pressed={isEarnedOnly} onClick={toggleEarnedOnly}>
          {t.earnedOnly}
        </button>
      </div>
      <CategoryLead categoryId={category} />

      <div className={s.grid()}>{badgeCards}</div>
    </div>
  );
}
