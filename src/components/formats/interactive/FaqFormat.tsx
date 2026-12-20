"use client";

import React, { useRef, useState, type ChangeEvent } from "react";
import { difference, forEach } from "lodash-es";
import { GiHelp } from "react-icons/gi";
import { PiMagnifyingGlassDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AlmanacAccordion } from "@/components/ui/primitives";
import { container, coverImage, eyebrow, field, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { CategoryChips, FaqEntry, matchesFaq, type NumberedFaq } from "./FaqParts";
import { faq as s } from "./FaqFormat.styles";

const ui = formatsUi.faq;
const CLASS_NAMES = {
  root: container({ width: "6xl", pad: "top" }),
  aside: surface({ padding: "base", className: s.aside() }),
  bannerFrame: "overflow-hidden rounded-2xl",
  banner: coverImage({ height: "sm" }),
  eyebrow: eyebrow({ size: "widest" }),
  title: heading({ spacing: "normal" }),
  intro: text({ size: "sm", className: "mt-2" }),
  search: "relative",
  searchInput: field({ withIcon: true }),
  entriesCol: "lg:col-span-8",
  entries: "space-y-3",
} as const;
const SEARCH_INPUT = { type: "text", placeholder: ui.searchPlaceholder, className: CLASS_NAMES.searchInput } as const;
/** Several answers may stay open at once. */
const ACCORDION_TYPE = "multiple";

interface FaqHeaderProps {
  readonly topic: TopicContent;
  readonly itemCount: number;
}

/** The topic's picture, how many questions there are, and what they are about. */
function FaqHeader({ topic: { slug, title, faq }, itemCount }: FaqHeaderProps) {
  const ornamentImage = topicOrnament(slug, "faq");
  return (
    <>
      <div className={CLASS_NAMES.bannerFrame}>
        <img src={ornamentImage} alt={ui.imageAlt} className={CLASS_NAMES.banner} />
      </div>
      <div>
        <span className={CLASS_NAMES.eyebrow}>
          <GiHelp className={ICON_SIZES.md} /> {itemCount} {ui.countSuffix}
        </span>
        <h1 className={CLASS_NAMES.title}>
          {ui.titlePrefix} {title}
        </h1>
        <p className={CLASS_NAMES.intro}>
          <RichMathText text={faq.intro} />
        </p>
      </div>
    </>
  );
}

interface SearchFieldProps {
  readonly query: string;
  readonly onQuery: (query: string) => void;
}

function SearchField({ query, onQuery }: SearchFieldProps) {
  const updateQuery = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => onQuery(value);
  return (
    <div className={CLASS_NAMES.search}>
      <PiMagnifyingGlassDuotone className={s.searchIcon()} />
      <input {...SEARCH_INPUT} value={query} onChange={updateQuery} />
    </div>
  );
}

interface ShownCountProps {
  readonly shownCount: number;
  readonly itemCount: number;
}

const ShownCount = ({ shownCount, itemCount }: ShownCountProps) => (
  <div className={s.counter()}>
    {ui.showingPrefix} <strong>{shownCount}</strong> {ui.showingMiddle} {itemCount} {ui.showingSuffix}
  </div>
);

const reportOpened = (questionId: string) => trackActivity("question_open", { question_id: questionId });

/** Reports each question as it opens; the first one starts out open. */
function useQuestionReport(openByDefault: readonly string[]) {
  const openIdsRef = useRef(openByDefault);
  return (openIds: string[]) => {
    const newlyOpened = difference(openIds, openIdsRef.current);
    openIdsRef.current = openIds;
    forEach(newlyOpened, reportOpened);
  };
}

/** The topic's questions, narrowed by category and by what the reader types. */
export function FaqFormat({ topic }: { readonly topic: TopicContent }) {
  const { items } = topic.faq;
  const [selectedCategory, setSelectedCategory] = useState<string>(ui.allCategory);
  const [query, setQuery] = useState("");

  const itemCount = items.length;
  const numberedItems: NumberedFaq[] = items.map((item, idx) => ({ ...item, stableNumber: idx + 1 }));
  const shownItems = numberedItems.filter((item) => matchesFaq(item, selectedCategory, ui.allCategory, query));
  const openByDefault = [shownItems[0]?.id ?? ""];
  const reportQuestions = useQuestionReport(openByDefault);
  useSearchReport(query, shownItems.length);
  const chooseCategory = (category: string) => {
    trackActivity("category_choose", { question_category: category });
    setSelectedCategory(category);
  };
  const faqEntries = shownItems.map((item) => <FaqEntry key={item.id} item={item} />);

  return (
    <article className={CLASS_NAMES.root}>
      <div className={s.layout()}>
        <aside className={CLASS_NAMES.aside}>
          <FaqHeader topic={topic} itemCount={itemCount} />
          <SearchField query={query} onQuery={setQuery} />
          <CategoryChips categories={ui.categories} selected={selectedCategory} onSelect={chooseCategory} />
          <ShownCount shownCount={shownItems.length} itemCount={itemCount} />
        </aside>

        <div className={CLASS_NAMES.entriesCol}>
          <AlmanacAccordion
            type={ACCORDION_TYPE}
            defaultValue={openByDefault}
            onValueChange={reportQuestions}
            className={CLASS_NAMES.entries}
          >
            {faqEntries}
          </AlmanacAccordion>
        </div>
      </div>
    </article>
  );
}
