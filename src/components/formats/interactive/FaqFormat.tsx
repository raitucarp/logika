"use client";

import React, { useState } from "react";
import { GiHelp } from "react-icons/gi";
import { PiMagnifyingGlassDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
} from "@/components/ui/primitives";
import { chip, container, coverImage, eyebrow, field, heading, pill, surface, text } from "@/components/ui/recipes";
import { faq as s } from "./FaqFormat.styles";

export function FaqFormat({ topic }: { topic: TopicContent }) {
  const { faq } = topic;
  const ui = formatsUi.faq;
  const [selectedCat, setSelectedCat] = useState<string>(ui.allCategory);
  const [query, setQuery] = useState("");

  const indexed = faq.items.map((item, idx) => ({ ...item, stableNumber: idx + 1 }));
  const filtered = indexed.filter((item) => {
    const matchCat = selectedCat === ui.allCategory || item.category === selectedCat;
    const matchQ =
      !query.trim() ||
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <article className={container({ width: "6xl", pad: "top" })}>
      <div className={s.layout()}>
        <aside className={surface({ padding: "base", className: s.aside() })}>
          <div className="overflow-hidden rounded-2xl">
            <img src={ui.image} alt={ui.imageAlt} className={coverImage({ height: "sm" })} />
          </div>
          <div>
            <span className={eyebrow({ size: "widest" })}>
              <GiHelp className="h-4 w-4" /> {faq.items.length} {ui.countSuffix}
            </span>
            <h1 className={heading({ spacing: "normal" })}>{ui.titlePrefix} {topic.title}</h1>
            <p className={text({ size: "sm", className: "mt-2" })}>
              <RichMathText text={faq.intro} />
            </p>
          </div>

          <div className="relative">
            <PiMagnifyingGlassDuotone className={s.searchIcon()} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className={field({ withIcon: true })}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ui.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={chip({ active: selectedCat === cat })}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className={s.counter()}>
            {ui.showingPrefix} <strong>{filtered.length}</strong> {ui.showingMiddle} {faq.items.length} {ui.showingSuffix}
          </div>
        </aside>

        <div className="lg:col-span-8">
          <AlmanacAccordion type="multiple" defaultValue={[filtered[0]?.id ?? ""]} className="space-y-3">
            {filtered.map((item) => (
              <AlmanacAccordionItem key={item.id} value={item.id}>
                <AlmanacAccordionTrigger>
                  <div className={s.question()}>
                    <span className={pill({ tone: "accent", size: "xs", mono: true, weight: "bold", className: s.number() })}>
                      Q{String(item.stableNumber).padStart(2, "0")}
                    </span>
                    <div>
                      <span className={s.category({ category: item.category })}>
                        {item.category}
                      </span>
                      <span><RichMathText text={item.question} /></span>
                    </div>
                  </div>
                </AlmanacAccordionTrigger>
                <AlmanacAccordionContent>
                  <p className="whitespace-pre-line"><RichMathText text={item.answer} /></p>
                  {item.formula && (
                    <div className={s.formula()}>
                      <MathTex tex={item.formula} display />
                    </div>
                  )}
                </AlmanacAccordionContent>
              </AlmanacAccordionItem>
            ))}
          </AlmanacAccordion>
        </div>
      </div>
    </article>
  );
}
