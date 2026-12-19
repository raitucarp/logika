"use client";

import React, { useState, type ChangeEvent } from "react";
import { GiHelp } from "react-icons/gi";
import { PiMagnifyingGlassDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { RichMathText } from "@/components/RichMathText";
import { AlmanacAccordion } from "@/components/ui/primitives";
import { container, coverImage, eyebrow, field, heading, surface, text } from "@/components/ui/recipes";
import { CategoryChips, FaqEntry, matchesFaq, type NumberedFaq } from "./FaqParts";
import { faq as s } from "./FaqFormat.styles";

const ui = formatsUi.faq;

export function FaqFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, faq } = topic;
  const ornamentImage = topicOrnament(slug, "faq");
  const { items, intro } = faq;
  const [selectedCategory, setSelectedCategory] = useState<string>(ui.allCategory);
  const [query, setQuery] = useState("");
  const updateQuery = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => setQuery(value);

  const numberedItems: NumberedFaq[] = items.map((item, idx) => ({ ...item, stableNumber: idx + 1 }));
  const shownItems = numberedItems.filter((item) => matchesFaq(item, selectedCategory, ui.allCategory, query));
  const openByDefault = [shownItems[0]?.id ?? ""];
  const faqEntries = shownItems.map((item) => <FaqEntry key={item.id} item={item} />);

  return (
    <article className={container({ width: "6xl", pad: "top" })}>
      <div className={s.layout()}>
        <aside className={surface({ padding: "base", className: s.aside() })}>
          <div className="overflow-hidden rounded-2xl">
            <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "sm" })} />
          </div>
          <div>
            <span className={eyebrow({ size: "widest" })}>
              <GiHelp className="h-4 w-4" /> {items.length} {ui.countSuffix}
            </span>
            <h1 className={heading({ spacing: "normal" })}>
              {ui.titlePrefix} {title}
            </h1>
            <p className={text({ size: "sm", className: "mt-2" })}>
              <RichMathText text={intro} />
            </p>
          </div>

          <div className="relative">
            <PiMagnifyingGlassDuotone className={s.searchIcon()} />
            <input
              type="text"
              value={query}
              onChange={updateQuery}
              placeholder={ui.searchPlaceholder}
              className={field({ withIcon: true })}
            />
          </div>

          <CategoryChips categories={ui.categories} selected={selectedCategory} onSelect={setSelectedCategory} />

          <div className={s.counter()}>
            {ui.showingPrefix} <strong>{shownItems.length}</strong> {ui.showingMiddle} {items.length} {ui.showingSuffix}
          </div>
        </aside>

        <div className="lg:col-span-8">
          <AlmanacAccordion type="multiple" defaultValue={openByDefault} className="space-y-3">
            {faqEntries}
          </AlmanacAccordion>
        </div>
      </div>
    </article>
  );
}
