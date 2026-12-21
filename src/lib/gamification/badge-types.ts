import type { BadgeContext, BadgeRule } from "./badge-rule-types";
import type { BadgeScope } from "./badge-scope-parts";

export type BadgeCategoryId =
  "wilayah" | "teorema" | "teknik" | "ekspedisi" | "tokoh" | "kebiasaan" | "bintang" | "rahasia";
export type RarityId = "umum" | "tak-biasa" | "langka" | "epik" | "legendaris";

export interface BadgeCategory {
  readonly id: BadgeCategoryId;
  readonly name: string;
  readonly description: string;
  readonly fallbackImage?: string;
}

export interface Rarity {
  readonly id: RarityId;
  readonly name: string;
  readonly maxEffort: number | null;
}

/** A badge as written in its category's JSON file, before its rule is typed and its rarity worked out. */
export interface RawBadge {
  readonly id: string;
  /** The picture's file name in full words, when the id is shorter: ids are kept because progress stores them. */
  readonly image?: string;
  readonly name: string;
  readonly description: string;
  readonly hidden?: boolean;
  readonly rule: unknown;
}

export interface BadgeDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: BadgeCategoryId;
  readonly rarity: Rarity;
  readonly hidden: boolean;
  readonly image: string;
  /** Shown while `image` is not drawn yet: the category's own picture. */
  readonly fallbackImage: string;
  readonly scope: BadgeScope;
  readonly rule: BadgeRule;
  readonly check: (badgeContext: BadgeContext) => boolean;
}
