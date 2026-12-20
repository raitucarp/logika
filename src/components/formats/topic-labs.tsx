"use client";

import { createElement } from "react";
import dynamic from "next/dynamic";
import type * as SetLabsModule from "./topic-labs-sets";
import type * as RelationLabsModule from "./topic-labs-relations";
import type * as FunctionLabsModule from "./topic-labs-functions";
import type * as SizeLabsModule from "./topic-labs-size";
import type * as ArithmeticLabsModule from "./topic-labs-arithmetic";
import type { ChapterLabsProps } from "./topic-module-types";

const pickSetLabs = ({ SetChapterLabs }: typeof SetLabsModule) => SetChapterLabs;
const pickRelationLabs = ({ RelationChapterLabs }: typeof RelationLabsModule) => RelationChapterLabs;
const pickFunctionLabs = ({ FunctionChapterLabs }: typeof FunctionLabsModule) => FunctionChapterLabs;
const pickSizeLabs = ({ SizeChapterLabs }: typeof SizeLabsModule) => SizeChapterLabs;
const pickArithmeticLabs = ({ ArithmeticChapterLabs }: typeof ArithmeticLabsModule) => ArithmeticChapterLabs;

/** The labs of each chapter, by chapter slug: a lab page downloads its own chapter's labs only. */
const LABS_BY_CHAPTER = {
  himpunan: dynamic(() => import("./topic-labs-sets").then(pickSetLabs)),
  relasi: dynamic(() => import("./topic-labs-relations").then(pickRelationLabs)),
  fungsi: dynamic(() => import("./topic-labs-functions").then(pickFunctionLabs)),
  "ukuran-himpunan": dynamic(() => import("./topic-labs-size").then(pickSizeLabs)),
  aritmetisasi: dynamic(() => import("./topic-labs-arithmetic").then(pickArithmeticLabs)),
} as const;

const isKnownChapter = (chapterSlug: string): chapterSlug is keyof typeof LABS_BY_CHAPTER =>
  chapterSlug in LABS_BY_CHAPTER;

interface TopicLabsProps extends ChapterLabsProps {
  readonly chapterSlug: string;
}

export function TopicLabs({ chapterSlug, slug, interactive }: TopicLabsProps) {
  if (!isKnownChapter(chapterSlug)) return null;
  const { [chapterSlug]: chapterLabs } = LABS_BY_CHAPTER;
  return createElement(chapterLabs, { slug, interactive });
}
