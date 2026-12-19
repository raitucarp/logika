"use client";

import React, { useMemo, useState } from "react";
import { countBy, sortBy } from "lodash-es";
import { GiTrophyCup } from "react-icons/gi";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { chip, surface, text } from "@/components/ui/recipes";
import { BADGE_CATEGORIES, BADGE_DEFINITIONS, RARITIES } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { BadgeCard, badgeState } from "./BadgeCard";
import { badgesGallery as s } from "./BadgesGallery.styles";

const { badges: t } = skilltreeCopy;
const RARITY_RANK = Object.fromEntries(RARITIES.map(({ id }, rarityIndex) => [id, rarityIndex]));
const TOTAL_PER_CATEGORY = countBy(BADGE_DEFINITIONS, "category");
const STATE_RANK = { earned: 0, open: 1, waiting: 2 } as const;

const CLASS_NAMES = {
  root: surface({ padding: "lg" }),
  headingIcon: "h-5 w-5 text-gold",
  heading: "font-display text-2xl font-bold",
  lead: text({ size: "md", className: "max-w-3xl" }),
} as const;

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

/** The gallery's name with how many badges are earned, and what badges are for. */
const GalleryHeader = ({ earnedCount }: { readonly earnedCount: number }) => (
  <>
    <div className={s.header()}>
      <GiTrophyCup className={CLASS_NAMES.headingIcon} />
      <h2 className={CLASS_NAMES.heading}>{`${t.heading} (${earnedCount}/${BADGE_DEFINITIONS.length})`}</h2>
    </div>
    <p className={CLASS_NAMES.lead}>{t.lead}</p>
  </>
);

type BadgeFilters = ReturnType<typeof useBadgeFilters>;

interface FilterTabsProps extends Pick<BadgeFilters, "category" | "setCategory" | "isEarnedOnly" | "toggleEarnedOnly"> {
  readonly earnedBadges: readonly BadgeDefinitionItem[];
}

/** One tab per category with its earned count, a tab for all, and a switch for earned badges only. */
function FilterTabs({ category, setCategory, isEarnedOnly, toggleEarnedOnly, earnedBadges }: FilterTabsProps) {
  const earnedPerCategory = countBy(earnedBadges, "category");
  const isShowingAll = category === null;
  const showAll = () => setCategory(null);
  const categoryTabs = BADGE_CATEGORIES.map(({ id, name }) => {
    const tabLabel = `${name} ${earnedPerCategory[id] ?? 0}/${TOTAL_PER_CATEGORY[id] ?? 0}`;
    const isChosen = category === id;
    const showCategory = () => setCategory(id);
    return (
      <button key={id} type={BUTTON_TYPE} className={chip({ active: isChosen })} onClick={showCategory}>
        {tabLabel}
      </button>
    );
  });
  return (
    <div className={s.tabs()}>
      <button type={BUTTON_TYPE} className={chip({ active: isShowingAll })} onClick={showAll}>
        {t.all}
      </button>
      {categoryTabs}
      <button type={BUTTON_TYPE} className={chip({ active: isEarnedOnly })} aria-pressed={isEarnedOnly} onClick={toggleEarnedOnly}>
        {t.earnedOnly}
      </button>
    </div>
  );
}

/** Every badge across OpenLogic, by category: earned first, then reachable now, then waiting for content. */
export function BadgesGallery({ unlockedBadges }: { readonly unlockedBadges: readonly string[] }) {
  const { isEarned, shownBadges, ...filters } = useBadgeFilters(unlockedBadges);
  const earnedBadges = BADGE_DEFINITIONS.filter(isEarned);
  const badgeCards = shownBadges.map((badge) => <BadgeCard key={badge.id} badge={badge} earned={isEarned(badge)} />);

  return (
    <div className={CLASS_NAMES.root}>
      <GalleryHeader earnedCount={earnedBadges.length} />
      <FilterTabs {...filters} earnedBadges={earnedBadges} />
      <CategoryLead categoryId={filters.category} />
      <div className={s.grid()}>{badgeCards}</div>
    </div>
  );
}
