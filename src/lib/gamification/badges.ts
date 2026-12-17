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
import { ruleScope, type BadgeScope } from "./badge-scope";

export type BadgeCategoryId =
  | "wilayah"
  | "teorema"
  | "teknik"
  | "ekspedisi"
  | "tokoh"
  | "kebiasaan"
  | "bintang"
  | "rahasia";
export type RarityId = "umum" | "tak-biasa" | "langka" | "epik" | "legendaris";

export interface BadgeCategory {
  id: BadgeCategoryId;
  name: string;
  description: string;
  fallbackImage?: string;
}

export interface Rarity {
  id: RarityId;
  name: string;
  maxEffort: number | null;
}

interface RawBadge {
  id: string;
  name: string;
  description: string;
  hidden?: boolean;
  rule: unknown;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  category: BadgeCategoryId;
  rarity: Rarity;
  hidden: boolean;
  image: string;
  /** Shown while `image` is not drawn yet: the category's own picture. */
  fallbackImage: string;
  scope: BadgeScope;
  rule: BadgeRule;
  check: (ctx: BadgeContext) => boolean;
}

export const BADGE_CATEGORIES = meta.categories as BadgeCategory[];
export const RARITIES = meta.rarities as Rarity[];
export const RARITY_BY_ID = keyBy(RARITIES, "id");

const RAW: Record<BadgeCategoryId, RawBadge[]> = { wilayah, teorema, teknik, ekspedisi, tokoh, kebiasaan, bintang, rahasia };

const rarityFor = (effort: number): Rarity =>
  RARITIES.find((r) => r.maxEffort === null || effort <= r.maxEffort) ?? RARITIES[RARITIES.length - 1];

export const BADGE_DEFINITIONS: BadgeDefinition[] = flatMap(BADGE_CATEGORIES, (category) =>
  RAW[category.id].map((raw) => {
    const rule = raw.rule as BadgeRule;
    const scope = ruleScope(rule);
    return {
      id: raw.id,
      name: raw.name,
      description: raw.description,
      category: category.id,
      rarity: rarityFor(scope.effort),
      hidden: raw.hidden ?? false,
      image: `/images/badges/${raw.id}.webp`,
      fallbackImage: category.fallbackImage ?? meta.fallbackImage,
      scope,
      rule,
      check: (ctx: BadgeContext) => evaluateBadgeRule(rule, ctx),
    };
  })
);

export const BADGE_BY_ID = keyBy(BADGE_DEFINITIONS, "id");
