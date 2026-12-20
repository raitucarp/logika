import { motion } from "framer-motion";
import { has } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellCatalogConfiguration, RussellCatalogSet } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";

export type Verdicts = Record<string, boolean>;

const whenNotAnswered = () => "open" as const;

const whenRight = () => "right" as const;

const otherwiseWrong = () => "wrong" as const;

export const cardState = ({ id, selfMember }: RussellCatalogSet, verdicts: Verdicts) =>
  match({ answered: has(verdicts, id), right: verdicts[id] === selfMember })
    .with({ answered: false }, whenNotAnswered)
    .with({ right: true }, whenRight)
    .otherwise(otherwiseWrong);

const TAP_SHRINK = { scale: 0.95 };

export const RUSSELL_CATALOG_CARD = {
  setName: { className: text({ size: "sm" }) },
  finalPrompt: { className: text({ size: "md", tone: "ink", weight: "semibold" }) },
  collection: { className: "overflow-x-auto text-sm" },
} as const;

interface CatalogCardProps {
  readonly set: RussellCatalogSet;
  readonly verdicts: Verdicts;
  readonly mark: (id: string, hasSaidSelf: boolean) => void;
  readonly configuration: RussellCatalogConfiguration;
}

/** One catalogue: does it list itself? */
export function CatalogCard({ set, verdicts, mark, configuration }: CatalogCardProps) {
  const state = cardState(set, verdicts);
  const renderAnswerButton = (hasSaidSelf: boolean) => {
    const markAnswer = () => mark(set.id, hasSaidSelf);
    const answerLabel = hasSaidSelf ? configuration.selfLabel : configuration.notSelfLabel;
    const answerButtonClassName = lab.toggle({ active: verdicts[set.id] === hasSaidSelf, shape: "pill" });
    return (
      <motion.button
        key={String(hasSaidSelf)}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={markAnswer}
        className={answerButtonClassName}
      >
        <RichMathText text={answerLabel} />
      </motion.button>
    );
  };
  const answerButtons = ([true, false] as const).map(renderAnswerButton);
  const feedbackPrefix = state === "right" ? configuration.rightPrefix : configuration.wrongPrefix;
  const answerFeedbackClassName = russellStyles.feedback({ ok: state === "right" });
  const feedbackNote =
    state !== "open" ? (
      <p className={answerFeedbackClassName}>
        <strong>{feedbackPrefix}</strong> <RichMathText text={set.why} />
      </p>
    ) : null;
  return (
    <div className={russellStyles.setCard({ state })}>
      <FormulaBox className={russellStyles.setTex()} tex={set.tex} />
      <RichLine className={RUSSELL_CATALOG_CARD.setName.className} text={set.name} />
      <div className={russellStyles.choiceRow()}>{answerButtons}</div>
      {feedbackNote}
    </div>
  );
}
