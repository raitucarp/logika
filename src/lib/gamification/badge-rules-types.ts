import { type MasteryLevel } from "@/lib/curriculum/mastery";
import type { BadgeRule } from "./badge-rule-types";

export interface WhenCompletedCountInput {
  min: number;
}

export interface WhenChaptersPerfectInput {
  chapters: readonly string[];
}

export interface WhenSecretInput {
  flag: string;
}

export interface WhenSectionFormatsInput {
  sectionId: string;
  min: number;
}

export interface WhenSectionCompleteInput {
  sectionId: string;
}

export interface WhenFormatsAllInput {
  formats: readonly string[];
}

export interface WhenSectionsLevelInput {
  sections: readonly string[];
  level: MasteryLevel;
}

export interface WhenChaptersLevelInput {
  chapters: readonly string[];
  level: MasteryLevel;
}

export interface WhenPartLevelInput {
  part: string;
  level: MasteryLevel;
}

export interface WhenAllPartsLevelInput {
  level: MasteryLevel;
}

export interface WhenPathLevelInput {
  path: string;
  level: MasteryLevel;
}

export interface WhenAnyOfInput {
  rules: readonly BadgeRule[];
}
