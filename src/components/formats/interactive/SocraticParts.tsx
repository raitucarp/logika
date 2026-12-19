"use client";

import React from "react";
import { motion } from "framer-motion";
import type { SocraticTurn } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { surface, text } from "@/components/ui/recipes";
import { socratic as s } from "./SocraticFormat.styles";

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

function Insight({ insight }: { readonly insight?: string }) {
  if (!insight) return null;
  return (
    <p className={s.insight()}>
      <strong>{ui.insightPrefix}</strong> <RichMathText text={insight} />
    </p>
  );
}

export function DialogueBubble({ line: { speaker, text: lineText, insight } }: { readonly line: DialogueLine }) {
  const isSokrates = speaker === "Sokrates";
  const avatarLetter = isSokrates ? "S" : "K";
  const speakerName = isSokrates ? ui.sokratesLabel : ui.learnerLabel;
  return (
    <motion.div {...BUBBLE_MOTION} className={CLASS_NAMES.line}>
      <div className={s.bubble({ speaker })}>
        <div className={CLASS_NAMES.speakerRow}>
          <span className={s.avatar({ speaker })}>{avatarLetter}</span>
          <span className={s.speakerLabel({ speaker })}>{speakerName}</span>
        </div>
        <p className={CLASS_NAMES.words}>
          <RichMathText text={lineText} />
        </p>
        <Insight insight={insight} />
      </div>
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
  const choiceButtons = choices.map((choice, idx) => {
    const handleChoose = () => onChoose(choice);
    return (
      <motion.button key={idx} type={BUTTON_TYPE} whileTap={CHOICE_TAP} onClick={handleChoose} className={s.choice()}>
        <RichMathText text={choice.label} />
      </motion.button>
    );
  });
  return (
    <div className={CLASS_NAMES.choices}>
      <div className={s.prompt()}>{ui.choosePrompt}</div>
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
    <button type={BUTTON_TYPE} onClick={handleAdvance} className={s.continue()}>
      {ui.continueLabel}
    </button>
  );
}

const DialogueDone = () => (
  <div className={CLASS_NAMES.done}>
    <div className={s.doneHeading()}>{ui.doneHeading}</div>
    <p className={CLASS_NAMES.doneMessage}>{ui.doneMessage}</p>
  </div>
);

/** What the learner can do now: pick an answer, read on, or see that the dialogue is over. */
function TurnActions({ turn: { choices = [], nextId }, onChoose, onAdvance }: TurnActionsProps) {
  const hasChoices = choices.length > 0;
  if (hasChoices) return <ChoiceList choices={choices} onChoose={onChoose} />;
  return nextId ? <ContinueButton nextId={nextId} onAdvance={onAdvance} /> : <DialogueDone />;
}

export function CurrentTurnPanel({ turn, ...actions }: Omit<TurnActionsProps, "turn"> & { readonly turn?: SocraticTurn }) {
  if (!turn) return null;
  return (
    <div className={CLASS_NAMES.panel}>
      <TurnActions turn={turn} {...actions} />
    </div>
  );
}
