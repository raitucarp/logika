"use client";

import React from "react";
import { motion } from "motion/react";
import type { SocraticTurn } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { surface, text } from "@/components/ui/recipes";
import { socratic as socraticStyles } from "./SocraticFormat.styles";
import { map } from "lodash-es";
import { Box, Paragraph, Span } from "@/components/ui/Blocks";

const ui = formatsUi.socratic;
const BUBBLE_MOTION = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } } as const;
const CHOICE_TAP = { scale: 0.99 };
const CLASS_NAMES = {
  line: "w-full",
  speakerRow: "mb-2 flex items-center gap-2.5",
  words: "font-literary text-base leading-relaxed",
  choices: "space-y-3",
  done: "space-y-2 text-center",
  doneMessage: text({ leading: "none" }),
  panel: surface({ variant: "inset", padding: "compact", className: "mt-6" }),
} as const;

/** One line said so far: by Socrates, or by the learner with the insight their choice earned. */
export interface DialogueLine {
  speaker: SocraticTurn["speaker"];
  text: string;
  insight?: string;
}

type Choice = NonNullable<SocraticTurn["choices"]>[number];

interface InsightProps {
  readonly insight?: string;
}

function Insight({ insight }: InsightProps) {
  if (!insight) return null;
  return (
    <p className={socraticStyles.insight()}>
      <strong>{ui.insightPrefix}</strong> <RichMathText text={insight} />
    </p>
  );
}

interface DialogueBubbleProps {
  readonly line: DialogueLine;
}

export function DialogueBubble({ line: { speaker, text: lineText, insight } }: DialogueBubbleProps) {
  const isSokrates = speaker === "Sokrates";
  const avatarLetter = isSokrates ? "S" : "K";
  const speakerName = isSokrates ? ui.sokratesLabel : ui.learnerLabel;
  return (
    <motion.div {...BUBBLE_MOTION} className={CLASS_NAMES.line}>
      <Box className={socraticStyles.bubble({ speaker })}>
        <Box className={CLASS_NAMES.speakerRow}>
          <Span className={socraticStyles.avatar({ speaker })}>{avatarLetter}</Span>
          <Span className={socraticStyles.speakerLabel({ speaker })}>{speakerName}</Span>
        </Box>
        <Paragraph className={CLASS_NAMES.words}>
          <RichMathText text={lineText} />
        </Paragraph>
        <Insight insight={insight} />
      </Box>
    </motion.div>
  );
}

interface TurnActionsProps {
  readonly turn: SocraticTurn;
  readonly onChoose: (choice: Choice) => void;
  readonly onAdvance: (nextId: string) => void;
}

interface ChoiceListProps extends Pick<TurnActionsProps, "onChoose"> {
  readonly choices: readonly Choice[];
}

function ChoiceList({ choices, onChoose }: ChoiceListProps) {
  const renderChoiceButton = (choice: Choice, index: number) => {
    const handleChoose = () => onChoose(choice);
    return (
      <motion.button
        key={index}
        type={BUTTON_TYPE}
        whileTap={CHOICE_TAP}
        onClick={handleChoose}
        className={socraticStyles.choice()}
      >
        <RichMathText text={choice.label} />
      </motion.button>
    );
  };
  const choiceButtons = map(choices, renderChoiceButton);
  return (
    <div className={CLASS_NAMES.choices}>
      <div className={socraticStyles.prompt()}>{ui.choosePrompt}</div>
      {choiceButtons}
    </div>
  );
}

interface ContinueButtonProps extends Pick<TurnActionsProps, "onAdvance"> {
  readonly nextId: string;
}

function ContinueButton({ nextId, onAdvance }: ContinueButtonProps) {
  const handleAdvance = () => onAdvance(nextId);
  return (
    <button type={BUTTON_TYPE} onClick={handleAdvance} className={socraticStyles.continue()}>
      {ui.continueLabel}
    </button>
  );
}

const DialogueDone = () => (
  <div className={CLASS_NAMES.done}>
    <div className={socraticStyles.doneHeading()}>{ui.doneHeading}</div>
    <p className={CLASS_NAMES.doneMessage}>{ui.doneMessage}</p>
  </div>
);

/** What the learner can do now: pick an answer, read on, or see that the dialogue is over. */
function TurnActions({ turn: { choices = [], nextId }, onChoose, onAdvance }: TurnActionsProps) {
  const hasChoices = choices.length > 0;
  if (hasChoices) return <ChoiceList choices={choices} onChoose={onChoose} />;
  return nextId ? <ContinueButton nextId={nextId} onAdvance={onAdvance} /> : <DialogueDone />;
}

type CurrentTurnPanelProps = Omit<TurnActionsProps, "turn"> & { readonly turn?: SocraticTurn };

export function CurrentTurnPanel({ turn, ...actions }: CurrentTurnPanelProps) {
  if (!turn) return null;
  return (
    <Box className={CLASS_NAMES.panel}>
      <TurnActions turn={turn} {...actions} />
    </Box>
  );
}
