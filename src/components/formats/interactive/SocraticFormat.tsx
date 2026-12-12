"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiChatBubble } from "react-icons/gi";
import { PiArrowsCounterClockwiseBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { socratic as s } from "./SocraticFormat.styles";

export function SocraticFormat({ topic }: { topic: TopicContent }) {
  const { socratic } = topic;
  const ui = formatsUi.socratic;
  const turnMap = new Map(socratic.turns.map((t) => [t.id, t]));
  const [history, setHistory] = useState<
    { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[]
  >([{ speaker: socratic.turns[0].speaker, text: socratic.turns[0].text }]);
  const [currentId, setCurrentId] = useState(socratic.turns[0].id);
  const currentTurn = turnMap.get(currentId);

  function chooseOption(label: string, nextId: string, insight: string) {
    const nextTurn = turnMap.get(nextId);
    const additions: { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[] = [
      { speaker: "Murid", text: label, insight },
    ];
    if (nextTurn) additions.push({ speaker: nextTurn.speaker, text: nextTurn.text });
    setHistory((h) => [...h, ...additions]);
    setCurrentId(nextId);
  }

  function advanceLinear(nextId: string) {
    const nextTurn = turnMap.get(nextId);
    if (!nextTurn) return;
    setHistory((h) => [...h, { speaker: nextTurn.speaker, text: nextTurn.text }]);
    setCurrentId(nextId);
  }

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <header className="mb-6 space-y-5">
        <div className={s.headerRow()}>
          <div>
            <span className={eyebrow()}>
              <GiChatBubble className="h-4 w-4" /> {ui.eyebrow} · {ui.turnPrefix} {history.length}
            </span>
            <h1 className={heading({ level: "section", spacing: "normal" })}>{socratic.title}</h1>
            <p className={text({ tone: "muted", leading: "none", className: "mt-1" })}>{socratic.setting}</p>
          </div>
          {history.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setHistory([{ speaker: socratic.turns[0].speaker, text: socratic.turns[0].text }]);
                setCurrentId(socratic.turns[0].id);
              }}
              className={s.reset()}
            >
              <PiArrowsCounterClockwiseBold className="h-3.5 w-3.5" /> {ui.resetLabel}
            </button>
          )}
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ui.image} alt={ui.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      <div className="space-y-4">
        {history.map((item, i) => {
          const isSokrates = item.speaker === "Sokrates";
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
              <div className={s.bubble({ speaker: item.speaker })}>
                <div className="mb-2 flex items-center gap-2.5">
                  <span className={s.avatar({ speaker: item.speaker })}>{isSokrates ? "S" : "K"}</span>
                  <span className={s.speakerLabel({ speaker: item.speaker })}>
                    {isSokrates ? ui.sokratesLabel : ui.learnerLabel}
                  </span>
                </div>
                <p className="font-literary text-base leading-relaxed"><RichMathText text={item.text} /></p>
                {item.insight && (
                  <p className={s.insight()}>
                    <strong>{ui.insightPrefix}</strong> <RichMathText text={item.insight} />
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {currentTurn && (
        <div className={surface({ variant: "inset", padding: "compact", className: "mt-6" })}>
          {currentTurn.choices && currentTurn.choices.length > 0 ? (
            <div className="space-y-3">
              <div className={s.prompt()}>{ui.choosePrompt}</div>
              {currentTurn.choices.map((c, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() => chooseOption(c.label, c.nextId, c.insight)}
                  className={s.choice()}
                >
                  <RichMathText text={c.label} />
                </motion.button>
              ))}
            </div>
          ) : currentTurn.nextId ? (
            <button type="button" onClick={() => advanceLinear(currentTurn.nextId!)} className={s.continue()}>
              {ui.continueLabel}
            </button>
          ) : (
            <div className="space-y-2 text-center">
              <div className={s.doneHeading()}>{ui.doneHeading}</div>
              <p className={text({ leading: "none" })}>{ui.doneMessage}</p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
