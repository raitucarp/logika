"use client";

import React, { useRef, useState } from "react";
import { useAtom, useSetAtom } from "jotai";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { RichMathText } from "@/components/RichMathText";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordChallengeSolved } from "@/lib/gamification";
import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { labChallenge as s } from "./LabChallengeCard.styles";

export interface ChallengeOption {
  id: string;
  text: string;
  ok: boolean;
}

interface LabChallengeCardProps {
  kicker: string;
  title: React.ReactNode;
  prompt?: React.ReactNode;
  options: ChallengeOption[];
  challengeId: string;
  challengeTitle: string;
  successNote: React.ReactNode;
  wrongHint?: string;
}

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
  const correctOpt = options.find((o) => o.ok);
  const renderRich = (node: React.ReactNode) =>
    typeof node === "string" ? <RichMathText text={node} /> : node;

  async function handleSelect(opt: ChallengeOption) {
    setAnswer(opt.id);
    if (!opt.ok) return;
    const res = await recordChallengeSolved(gamification, challengeId, 30);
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

  return (
    <section className={surface({ padding: "lg", className: "space-y-4" })}>
      <span className={lab.eyebrow({ tone: "gold" })}>{kicker}</span>
      <h2 className={lab.title({ spaced: false })}>{renderRich(title)}</h2>
      {prompt && <p className={text({ leading: "none" })}>{renderRich(prompt)}</p>}

      <div className="space-y-2.5">
        {options.map((opt) => (
          <motion.button
            key={opt.id}
            type="button"
            whileTap={{ scale: 0.99 }}
            onClick={() => handleSelect(opt)}
            className={s.option({ selected: answer === opt.id, ok: opt.ok })}
          >
            <RichMathText text={opt.text} />
          </motion.button>
        ))}
      </div>

      {correctOpt && answer === correctOpt.id && (
        <div className={s.success()}>
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>{renderRich(successNote)}</div>
        </div>
      )}

      {wrongHint && answer && answer !== correctOpt?.id && (
        <p className="text-xs font-medium text-primary">
          <RichMathText text={wrongHint} />
        </p>
      )}
    </section>
  );
}
