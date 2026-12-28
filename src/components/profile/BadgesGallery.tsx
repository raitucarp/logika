"use client";

import React, { useMemo, useState } from "react";
import { countBy, filter, find, fromPairs, map, sortBy } from "lodash-es";
import { GiTrophyCup } from "react-icons/gi";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { chip, heading, surface, text } from "@/components/ui/recipes";
import { BADGE_CATEGORIES, BADGE_DEFINITIONS, RARITIES } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { BadgeCard, badgeState } from "./BadgeCard";
import { badgesGallery as badgesGalleryStyles } from "./BadgesGallery.styles";
import type { BadgeCategory, BadgeDefinition, Rarity, RarityId } from "@/lib/gamification/badge-types";

const { badges: copy } = skilltreeCopy;

const createRarityRank = ({ id }: Rarity, rarityIndex: number): [RarityId, number] => [id, rarityIndex];
const RARITY_RANK = fromPairs(map(RARITIES, createRarityRank));
const TOTAL_PER_CATEGORY = countBy(BADGE_DEFINITIONS, "category");
const STATE_RANK = { earned: 0, open: 1, waiting: 2 } as const;

const CLASS_NAMES = {
  root: surface({ padding: "lg" }),
  headingIcon: "h-5 w-5 text-gold",
  heading: heading({ level: "2xl" }),
  lead: text({ size: "md", className: "max-w-3xl" }),
} as const;

type BadgeDefinitionItem = (typeof BADGE_DEFINITIONS)[number];

const toggleEarnedOnlyForToggleEarnedOnly = (wasEarnedOnly: boolean) => !wasEarnedOnly;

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
  const shownBadges = sortBy(filter(BADGE_DEFINITIONS, isShown), [stateRankOf, rarityRankOf]);
  const toggleEarnedOnly = () => setEarnedOnly(toggleEarnedOnlyForToggleEarnedOnly);
  return { category, setCategory, isEarnedOnly, toggleEarnedOnly, isEarned, shownBadges };
}

interface CategoryLeadProps {
  readonly categoryId: string | null;
}

/** The chosen category's description, when one is chosen. */
function CategoryLead({ categoryId }: CategoryLeadProps) {
  const isChosenCategory = ({ id }: BadgeCategory) => id === categoryId;
  const chosenCategory = find(BADGE_CATEGORIES, isChosenCategory);
  if (!chosenCategory) return null;
  return <p className={badgesGalleryStyles.categoryLead()}>{chosenCategory.description}</p>;
}

interface GalleryHeaderProps {
  readonly earnedCount: number;
}

/** The gallery's name with how many badges are earned, and what badges are for. */
const GalleryHeader = ({ earnedCount }: GalleryHeaderProps) => (
  <>
    <div className={badgesGalleryStyles.header()}>
      <GiTrophyCup className={CLASS_NAMES.headingIcon} />
      <h2 className={CLASS_NAMES.heading}>{`${copy.heading} (${earnedCount}/${BADGE_DEFINITIONS.length})`}</h2>
    </div>
    <p className={CLASS_NAMES.lead}>{copy.lead}</p>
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
  const allTabClassName = chip({ active: isShowingAll });
  const renderCategoryTab = ({ id, name }: BadgeCategory) => {
    const tabLabel = `${name} ${earnedPerCategory[id] ?? 0}/${TOTAL_PER_CATEGORY[id] ?? 0}`;
    const isChosen = category === id;
    const showCategory = () => setCategory(id);
    const tabClassName = chip({ active: isChosen });
    return (
      <button key={id} type={BUTTON_TYPE} className={tabClassName} aria-pressed={isChosen} onClick={showCategory}>
        {tabLabel}
      </button>
    );
  };
  const categoryTabs = map(BADGE_CATEGORIES, renderCategoryTab);
  return (
    <div className={badgesGalleryStyles.tabs()}>
      <button type={BUTTON_TYPE} className={allTabClassName} aria-pressed={isShowingAll} onClick={showAll}>
        {copy.all}
      </button>
      {categoryTabs}
      <button
        type={BUTTON_TYPE}
        className={chip({ active: isEarnedOnly })}
        aria-pressed={isEarnedOnly}
        onClick={toggleEarnedOnly}
      >
        {copy.earnedOnly}
      </button>
    </div>
  );
}

interface BadgesGalleryProps {
  readonly unlockedBadges: readonly string[];
}

interface FrameProps {
  readonly children: React.ReactNode;
}

const GalleryFrame = ({ children }: FrameProps) => <div className={CLASS_NAMES.root}>{children}</div>;

const BadgeGrid = ({ children }: FrameProps) => <div className={badgesGalleryStyles.grid()}>{children}</div>;

/** Every badge across OpenLogic, by category: earned first, then reachable now, then waiting for content. */
export function BadgesGallery({ unlockedBadges }: BadgesGalleryProps) {
  const { isEarned, shownBadges, ...filters } = useBadgeFilters(unlockedBadges);
  const earnedBadges = filter(BADGE_DEFINITIONS, isEarned);
  const renderBadgeCard = (badge: BadgeDefinition) => (
    <BadgeCard key={badge.id} badge={badge} earned={isEarned(badge)} />
  );
  const badgeCards = map(shownBadges, renderBadgeCard);

  return (
    <GalleryFrame>
      <GalleryHeader earnedCount={earnedBadges.length} />
      <FilterTabs {...filters} earnedBadges={earnedBadges} />
      <CategoryLead categoryId={filters.category} />
      <BadgeGrid>{badgeCards}</BadgeGrid>
    </GalleryFrame>
  );
}
