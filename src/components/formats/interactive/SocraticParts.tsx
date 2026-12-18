"use client";

import React from "react";
import { motion } from "framer-motion";
import type { SocraticTurn } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { socratic as s } from "./SocraticFormat.styles";

const ui = formatsUi.socratic;
const BUBBLE_ENTER = { opacity: 0, y: 10 };
const BUBBLE_SHOWN = { opacity: 1, y: 0 };
const CHOICE_TAP = { scale: 0.99 };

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
    <motion.div initial={BUBBLE_ENTER} animate={BUBBLE_SHOWN} className="w-full">
      <div className={s.bubble({ speaker })}>
        <div className="mb-2 flex items-center gap-2.5">
          <span className={s.avatar({ speaker })}>{avatarLetter}</span>
          <span className={s.speakerLabel({ speaker })}>{speakerName}</span>
        </div>
        <p className="font-literary text-base leading-relaxed">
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

/** What the learner can do now: pick an answer, read on, or see that the dialogue is over. */
function TurnActions({ turn: { choices = [], nextId }, onChoose, onAdvance }: TurnActionsProps) {
  if (choices.length > 0) {
    const choiceButtons = choices.map((choice, idx) => {
      const handleChoose = () => onChoose(choice);
      return (
        <motion.button key={idx} type="button" whileTap={CHOICE_TAP} onClick={handleChoose} className={s.choice()}>
          <RichMathText text={choice.label} />
        </motion.button>
      );
    });
    return (
      <div className="space-y-3">
        <div className={s.prompt()}>{ui.choosePrompt}</div>
        {choiceButtons}
      </div>
    );
  }
  if (nextId) {
    const handleAdvance = () => onAdvance(nextId);
    return (
      <button type="button" onClick={handleAdvance} className={s.continue()}>
        {ui.continueLabel}
      </button>
    );
  }
  return (
    <div className="space-y-2 text-center">
      <div className={s.doneHeading()}>{ui.doneHeading}</div>
      <p className={text({ leading: "none" })}>{ui.doneMessage}</p>
    </div>
  );
}

export function CurrentTurnPanel({ turn, ...actions }: Omit<TurnActionsProps, "turn"> & { readonly turn?: SocraticTurn }) {
  if (!turn) return null;
  return (
    <div className={surface({ variant: "inset", padding: "compact", className: "mt-6" })}>
      <TurnActions turn={turn} {...actions} />
    </div>
  );
}
