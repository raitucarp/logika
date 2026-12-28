import React from "react";
import type { FaqItem } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { AlmanacAccordionContent, AlmanacAccordionItem, AlmanacAccordionTrigger } from "@/components/ui/primitives";
import { chip, flexBox, pill } from "@/components/ui/recipes";
import { faq as faqStyles } from "./FaqFormat.styles";
import { toLower, trim, includes, map, padStart } from "lodash-es";
import { Box, PlainButton } from "@/components/ui/Blocks";

const CLASS_NAMES = {
  chips: flexBox({ wrap: true, align: "none", gap: "1.5" }),
  number: pill({ tone: "accent", size: "xs", mono: true, weight: "bold", className: faqStyles.number() }),
  answer: "whitespace-pre-line",
} as const;
/** The formula under an answer stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

/** A question with the number it keeps whatever the filter hides. */
export interface NumberedFaq extends FaqItem {
  stableNumber: number;
}

/** Whether a question belongs to the chosen category and mentions the search text. */
export const matchesFaq = (
  { category, question, answer }: FaqItem,
  chosenCategory: string,
  allCategory: string,
  query: string
) => {
  const isInCategory = chosenCategory === allCategory || category === chosenCategory;
  const needle = toLower(query);
  const isFound = !trim(query) || includes(toLower(question), needle) || includes(toLower(answer), needle);
  return isInCategory && isFound;
};

interface CategoryChipsProps {
  readonly categories: readonly string[];
  readonly selected: string;
  readonly onSelect: (category: string) => void;
}

export function CategoryChips({ categories, selected, onSelect }: CategoryChipsProps) {
  const renderChip = (category: string) => {
    const isSelected = selected === category;
    const selectCategory = () => onSelect(category);
    const chipClassName = chip({ active: isSelected });
    return (
      <PlainButton key={category} onPress={selectCategory} isPressed={isSelected} className={chipClassName}>
        {category}
      </PlainButton>
    );
  };
  const chips = map(categories, renderChip);
  return <Box className={CLASS_NAMES.chips}>{chips}</Box>;
}

interface AnswerFormulaProps {
  readonly formula?: string;
}

function AnswerFormula({ formula }: AnswerFormulaProps) {
  if (!formula) return null;
  return (
    <div className={faqStyles.formula()}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
    </div>
  );
}

type AnsweredFaq = Pick<NumberedFaq, "answer" | "formula">;

interface FaqQuestionProps {
  readonly item: NumberedFaq;
}

const FaqQuestion = ({ item: { stableNumber, category, question } }: FaqQuestionProps) => {
  const questionNumber = padStart(String(stableNumber), 2, "0");
  return (
    <div className={faqStyles.question()}>
      <span className={CLASS_NAMES.number}>Q{questionNumber}</span>
      <div>
        <span className={faqStyles.category({ category })}>{category}</span>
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
export function FaqEntry({ item }: FaqQuestionProps) {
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
