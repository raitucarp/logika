"use client";

import React, { useRef, useState } from "react";
import { useAtom, useSetAtom } from "jotai";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { RichMathText } from "@/components/RichMathText";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordChallengeSolved } from "@/lib/gamification";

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
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-4">
      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
        {kicker}
      </span>
      <h2 className="font-display text-2xl font-bold">{renderRich(title)}</h2>
      {prompt && (
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          {renderRich(prompt)}
        </p>
      )}

      <div className="space-y-2.5">
        {options.map((opt) => (
          <motion.button
            key={opt.id}
            type="button"
            whileTap={{ scale: 0.99 }}
            onClick={() => handleSelect(opt)}
            className="w-full text-left rounded-2xl p-4 text-sm transition-all cursor-pointer"
            style={{
              backgroundColor:
                answer === opt.id
                  ? opt.ok
                    ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                    : "color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface))"
                  : "var(--bg-canvas)",
              border: `1.5px solid ${
                answer === opt.id
                  ? opt.ok
                    ? "var(--accent-secondary)"
                    : "var(--accent-primary)"
                  : "var(--border-hairline)"
              }`,
            }}
          >
            <RichMathText text={opt.text} />
          </motion.button>
        ))}
      </div>

      {correctOpt && answer === correctOpt.id && (
        <div
          className="rounded-2xl p-4 text-sm flex items-start gap-2.5"
          style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, transparent)", color: "var(--accent-secondary)" }}
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>{renderRich(successNote)}</div>
        </div>
      )}

      {wrongHint && answer && answer !== correctOpt?.id && (
        <p className="text-xs font-medium" style={{ color: "var(--accent-primary)" }}>
          <RichMathText text={wrongHint} />
        </p>
      )}
    </section>
  );
}
