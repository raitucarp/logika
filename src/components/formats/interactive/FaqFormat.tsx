"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { difference, forEach, map, filter } from "lodash-es";
import { GiHelp } from "react-icons/gi";
import { PiMagnifyingGlassDuotone } from "react-icons/pi";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AlmanacAccordion } from "@/components/ui/primitives";
import { container, coverImage, eyebrow, field, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { CategoryChips, FaqEntry, matchesFaq, type NumberedFaq } from "./FaqParts";
import { faq as faqStyles } from "./FaqFormat.styles";
import type { FaqItem } from "@/data/schema/format-items";
import type { FaqFormatProps, FaqHeaderProps, SearchFieldProps, ShownCountProps } from "./faq-format-types";
import { Article, Aside, Box } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.faq;
const CLASS_NAMES = {
  root: container({ width: "6xl", pad: "top" }),
  aside: surface({ padding: "base", className: faqStyles.aside() }),
  bannerFrame: "overflow-hidden rounded-2xl",
  banner: coverImage({ height: "sm" }),
  eyebrow: eyebrow({ size: "widest" }),
  title: heading({ spacing: "normal" }),
  intro: text({ size: "sm", className: "mt-2" }),
  search: "relative",
  searchInput: field({ withIcon: true }),
  entriesColumn: "lg:col-span-8",
  entries: "space-y-3",
} as const;
const SEARCH_INPUT = { type: "text", placeholder: ui.searchPlaceholder, className: CLASS_NAMES.searchInput } as const;
/** Several answers may stay open at once. */
const ACCORDION_TYPE = "multiple";

/** The topic's picture, how many questions there are, and what they are about. */
function FaqHeader({ topic: { slug, title, faq }, itemCount }: FaqHeaderProps) {
  const ornamentImage = topicOrnament(slug, "faq");
  return (
    <>
      <div className={CLASS_NAMES.bannerFrame}>
        <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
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

function SearchField({ query, onQuery }: SearchFieldProps) {
  const updateQuery = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => onQuery(value);
  return (
    <div className={CLASS_NAMES.search}>
      <PiMagnifyingGlassDuotone className={faqStyles.searchIcon()} />
      <input {...SEARCH_INPUT} value={query} onChange={updateQuery} />
    </div>
  );
}

const ShownCount = ({ shownCount, itemCount }: ShownCountProps) => (
  <div className={faqStyles.counter()}>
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

const createNumberedItem = (item: FaqItem, index: number) => ({ ...item, stableNumber: index + 1 });

/** The topic's questions, narrowed by category and by what the reader types. */
export function FaqFormat({ topic }: FaqFormatProps) {
  const { items } = topic.faq;
  const [selectedCategory, setSelectedCategory] = useState<string>(ui.allCategory);
  const [query, setQuery] = useState("");

  const itemCount = items.length;
  const numberedItems: NumberedFaq[] = map(items, createNumberedItem);
  const isShownQuestion = (item: NumberedFaq) => matchesFaq(item, selectedCategory, ui.allCategory, query);
  const shownItems = filter(numberedItems, isShownQuestion);
  const openByDefault = [shownItems[0]?.id ?? ""];
  const reportQuestions = useQuestionReport(openByDefault);
  useSearchReport(query, shownItems.length);
  const chooseCategory = (category: string) => {
    trackActivity("category_choose", { question_category: category });
    setSelectedCategory(category);
  };
  const renderFaqEntry = (item: NumberedFaq) => <FaqEntry key={item.id} item={item} />;
  const faqEntries = map(shownItems, renderFaqEntry);

  return (
    <Article className={CLASS_NAMES.root}>
      <Box className={faqStyles.layout()}>
        <Aside className={CLASS_NAMES.aside}>
          <FaqHeader topic={topic} itemCount={itemCount} />
          <SearchField query={query} onQuery={setQuery} />
          <CategoryChips categories={ui.categories} selected={selectedCategory} onSelect={chooseCategory} />
          <ShownCount shownCount={shownItems.length} itemCount={itemCount} />
        </Aside>

        <Box className={CLASS_NAMES.entriesColumn}>
          <AlmanacAccordion
            type={ACCORDION_TYPE}
            defaultValue={openByDefault}
            onValueChange={reportQuestions}
            className={CLASS_NAMES.entries}
          >
            {faqEntries}
          </AlmanacAccordion>
        </Box>
      </Box>
    </Article>
  );
}
