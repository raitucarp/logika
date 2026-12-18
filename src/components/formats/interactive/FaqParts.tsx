import React from "react";
import type { FaqItem } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { AlmanacAccordionContent, AlmanacAccordionItem, AlmanacAccordionTrigger } from "@/components/ui/primitives";
import { chip, pill } from "@/components/ui/recipes";
import { faq as s } from "./FaqFormat.styles";

/** A question with the number it keeps whatever the filter hides. */
export interface NumberedFaq extends FaqItem {
  stableNumber: number;
}

/** Whether a question belongs to the chosen category and mentions the search text. */
export const matchesFaq = ({ category, question, answer }: FaqItem, chosenCategory: string, allCategory: string, query: string) => {
  const isInCategory = chosenCategory === allCategory || category === chosenCategory;
  const needle = query.toLowerCase();
  const isFound = !query.trim() || question.toLowerCase().includes(needle) || answer.toLowerCase().includes(needle);
  return isInCategory && isFound;
};

interface CategoryChipsProps {
  readonly categories: readonly string[];
  readonly selected: string;
  readonly onSelect: (category: string) => void;
}

export function CategoryChips({ categories, selected, onSelect }: CategoryChipsProps) {
  const chips = categories.map((category) => {
    const selectCategory = () => onSelect(category);
    return (
      <button key={category} type="button" onClick={selectCategory} className={chip({ active: selected === category })}>
        {category}
      </button>
    );
  });
  return <div className="flex flex-wrap gap-1.5">{chips}</div>;
}

function AnswerFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} display />
    </div>
  );
}

const NUMBER_CLASS_NAME = pill({ tone: "accent", size: "xs", mono: true, weight: "bold", className: s.number() });

export function FaqEntry({ item: { id, stableNumber, category, question, answer, formula } }: { readonly item: NumberedFaq }) {
  const questionNumber = String(stableNumber).padStart(2, "0");
  return (
    <AlmanacAccordionItem value={id}>
      <AlmanacAccordionTrigger>
        <div className={s.question()}>
          <span className={NUMBER_CLASS_NAME}>Q{questionNumber}</span>
          <div>
            <span className={s.category({ category })}>{category}</span>
            <span>
              <RichMathText text={question} />
            </span>
          </div>
        </div>
      </AlmanacAccordionTrigger>
      <AlmanacAccordionContent>
        <p className="whitespace-pre-line">
          <RichMathText text={answer} />
        </p>
        <AnswerFormula formula={formula} />
      </AlmanacAccordionContent>
    </AlmanacAccordionItem>
  );
}
