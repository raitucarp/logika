"use client";

import React, { useRef, useState } from "react";
import { useAtom, useSetAtom } from "jotai";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { RichMathText } from "@/components/RichMathText";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { trackActivity } from "@/lib/analytics/activity";
import { pointsOfChallenge, recordChallengeSolved } from "@/lib/gamification";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { surface, text } from "@/components/ui/recipes";
import { BUTTON_TYPE, GAMIFIED } from "@/components/ui/attributes";
import { LAB_EYEBROWS } from "./lab-looks";
import { lab } from "./lab.styles";
import { labChallenge as s } from "./LabChallengeCard.styles";

export interface ChallengeOption {
  readonly id: string;
  readonly text: string;
  readonly ok: boolean;
}

interface LabChallengeCardProps {
  readonly kicker: string;
  readonly title: React.ReactNode;
  readonly prompt?: React.ReactNode;
  readonly options: ChallengeOption[];
  readonly challengeId: string;
  readonly challengeTitle: string;
  readonly successNote: React.ReactNode;
  readonly wrongHint?: string;
}

const { pointsPrefix, pointsSuffix } = formatsUiCopy.labChallenge;
const TAP_SHRINK = { scale: 0.99 };

const LAB_CHALLENGE_CARD = {
  promptText: { className: text({ leading: "none" }) },
  solvedIcon: { className: "h-5 w-5 shrink-0 mt-0.5" },
  hintLine: { className: "text-xs font-medium text-primary" },
  card: { className: surface({ padding: "lg", className: "space-y-4" }) },
  challengeTitle: { className: lab.title({ spaced: false }) },
  options: { className: "space-y-2.5" },
} as const;

export function LabChallengeCard({
  kicker,
  title,
  prompt,
  options,
  challengeId,
  challengeTitle,
  successNote,
  wrongHint,
}: LabChallengeCardProps) {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const [answer, setAnswer] = useState<string | null>(null);
  const toastIdRef = useRef(0);
  const pointsLine = `${pointsPrefix}${pointsOfChallenge(challengeId)}${pointsSuffix}`;
  const correctOpt = options.find(({ ok }) => ok);
  const renderRich = (node: React.ReactNode) => (typeof node === "string" ? <RichMathText text={node} /> : node);

  async function handleSelect(opt: ChallengeOption) {
    setAnswer(opt.id);
    trackActivity("challenge_answer", { challenge_id: challengeId, answer: opt.text, is_correct: opt.ok });
    if (!opt.ok) return;
    const res = await recordChallengeSolved(gamification, challengeId);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      toastIdRef.current += 1;
      setToast({
        id: toastIdRef.current,
        title: challengeTitle,
        xp: res.newlyEarnedXp,
        badgeName: res.newBadges[0]?.name,
      });
    }
  }

  const promptText = prompt ? <p {...LAB_CHALLENGE_CARD.promptText}>{renderRich(prompt)}</p> : null;
  const optionButtons = options.map((opt) => {
    const selectOption = () => handleSelect(opt);
    return (
      <motion.button
        key={opt.id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={selectOption}
        className={s.option({ selected: answer === opt.id, ok: opt.ok })}
      >
        <RichMathText text={opt.text} />
      </motion.button>
    );
  });
  const successPanel =
    correctOpt && answer === correctOpt.id ? (
      <div className={s.success()}>
        <CheckCircle2 {...LAB_CHALLENGE_CARD.solvedIcon} />
        <div>{renderRich(successNote)}</div>
      </div>
    ) : null;
  const wrongHintText =
    wrongHint && answer && answer !== correctOpt?.id ? (
      <p {...LAB_CHALLENGE_CARD.hintLine}>
        <RichMathText text={wrongHint} />
      </p>
    ) : null;
  return (
    <section {...LAB_CHALLENGE_CARD.card}>
      <span className={LAB_EYEBROWS.gold}>
        {kicker} <span className={GAMIFIED}>{pointsLine}</span>
      </span>
      <h2 {...LAB_CHALLENGE_CARD.challengeTitle}>{renderRich(title)}</h2>
      {promptText}

      <div {...LAB_CHALLENGE_CARD.options}>{optionButtons}</div>

      {successPanel}

      {wrongHintText}
    </section>
  );
}
