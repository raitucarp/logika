/**
 * Every badge, from the per-category JSON files, with its rarity worked out from the effort its rule takes
 * and its scope (how much of the content it needs is published yet).
 */
import { flatMap, keyBy } from "lodash-es";
import meta from "@/data/gamification/badge-meta.json";
import wilayah from "@/data/gamification/badges/wilayah.json";
import teorema from "@/data/gamification/badges/teorema.json";
import teknik from "@/data/gamification/badges/teknik.json";
import ekspedisi from "@/data/gamification/badges/ekspedisi.json";
import tokoh from "@/data/gamification/badges/tokoh.json";
import kebiasaan from "@/data/gamification/badges/kebiasaan.json";
import rahasia from "@/data/gamification/badges/rahasia.json";
import bintang from "@/data/gamification/badges/bintang.json";
import { evaluateBadgeRule, type BadgeContext, type BadgeRule } from "./badge-rules";
import { ruleScope } from "./badge-scope";
import type { BadgeCategory, BadgeCategoryId, BadgeDefinition, Rarity, RawBadge } from "./badge-types";

export * from "./badge-types";

const { categories, rarities, fallbackImage: DEFAULT_FALLBACK_IMAGE } = meta;
const BADGE_IMAGE_DIRECTION = "/images/badges";

// JSON strings widen to `string`; badge-meta.json holds only the ids these unions name.
export const BADGE_CATEGORIES = categories as BadgeCategory[];
export const RARITIES = rarities as Rarity[];
export const RARITY_BY_ID = keyBy(RARITIES, "id");
const HIGHEST_RARITY = RARITIES[RARITIES.length - 1];

const RAW_BADGES_BY_CATEGORY: Readonly<Record<BadgeCategoryId, readonly RawBadge[]>> = {
  wilayah,
  teorema,
  teknik,
  ekspedisi,
  tokoh,
  kebiasaan,
  bintang,
  rahasia,
};

const rarityFor = (effort: number): Rarity => {
  const fitsRarity = ({ maxEffort }: Rarity) => maxEffort === null || effort <= maxEffort;
  return RARITIES.find(fitsRarity) ?? HIGHEST_RARITY;
};

const badgeDefinitionOf =
  (badgeCategory: BadgeCategory) =>
  (rawBadge: RawBadge): BadgeDefinition => {
    const { id: category, fallbackImage: categoryFallbackImage } = badgeCategory;
    const { id, image: imageName = id, name, description, hidden: isHiddenInJson, rule: ruleInJson } = rawBadge;
    // Rules come from JSON; evaluateBadgeRule and ruleScope treat an unknown rule type as never met.
    const rule = ruleInJson as BadgeRule;
    const scope = ruleScope(rule);
    const { effort } = scope;
    const rarity = rarityFor(effort);
    const hidden = isHiddenInJson ?? false;
    const image = `${BADGE_IMAGE_DIRECTION}/${imageName}.webp`;
    const fallbackImage = categoryFallbackImage ?? DEFAULT_FALLBACK_IMAGE;
    const check = (badgeContext: BadgeContext) => evaluateBadgeRule(rule, badgeContext);
    return { id, name, description, category, rarity, hidden, image, fallbackImage, scope, rule, check };
  };

const definitionsOfCategory = (badgeCategory: BadgeCategory): BadgeDefinition[] => {
  const { id } = badgeCategory;
  const rawBadges = RAW_BADGES_BY_CATEGORY[id];
  const toDefinition = badgeDefinitionOf(badgeCategory);
  return rawBadges.map(toDefinition);
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = flatMap(BADGE_CATEGORIES, definitionsOfCategory);

export const BADGE_BY_ID = keyBy(BADGE_DEFINITIONS, "id");
