import React from "react";
import type { FaqItem } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AlmanacAccordionContent, AlmanacAccordionItem, AlmanacAccordionTrigger } from "@/components/ui/primitives";
import { chip, pill } from "@/components/ui/recipes";
import { faq as s } from "./FaqFormat.styles";

const CLASS_NAMES = {
  chips: "flex flex-wrap gap-1.5",
  number: pill({ tone: "accent", size: "xs", mono: true, weight: "bold", className: s.number() }),
  answer: "whitespace-pre-line",
} as const;
/** The formula under an answer stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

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
    const isSelected = selected === category;
    const selectCategory = () => onSelect(category);
    return (
      <button key={category} type={BUTTON_TYPE} onClick={selectCategory} className={chip({ active: isSelected })}>
        {category}
      </button>
    );
  });
  return <div className={CLASS_NAMES.chips}>{chips}</div>;
}

function AnswerFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
    </div>
  );
}

type AnsweredFaq = Pick<NumberedFaq, "answer" | "formula">;

const FaqQuestion = ({ item: { stableNumber, category, question } }: { readonly item: NumberedFaq }) => {
  const questionNumber = String(stableNumber).padStart(2, "0");
  return (
    <div className={s.question()}>
      <span className={CLASS_NAMES.number}>Q{questionNumber}</span>
      <div>
        <span className={s.category({ category })}>{category}</span>
        <span>
          <RichMathText text={question} />
        </span>
      </div>
    </div>
  );
};

const FaqAnswer = ({ answer, formula }: AnsweredFaq) => (
  <>
    <p className={CLASS_NAMES.answer}>
      <RichMathText text={answer} />
    </p>
    <AnswerFormula formula={formula} />
  </>
);

/** One question that opens to its answer. */
export function FaqEntry({ item }: { readonly item: NumberedFaq }) {
  const { id, answer, formula } = item;
  return (
    <AlmanacAccordionItem value={id}>
      <AlmanacAccordionTrigger>
        <FaqQuestion item={item} />
      </AlmanacAccordionTrigger>
      <AlmanacAccordionContent>
        <FaqAnswer answer={answer} formula={formula} />
      </AlmanacAccordionContent>
    </AlmanacAccordionItem>
  );
}
