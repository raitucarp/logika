"use client";

import React, { useState } from "react";
import { compact } from "lodash-es";
import { GiChatBubble } from "react-icons/gi";
import { PiArrowsCounterClockwiseBold } from "react-icons/pi";
import type { SocraticTurn, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { CurrentTurnPanel, DialogueBubble, type DialogueLine } from "./SocraticParts";
import { socratic as s } from "./SocraticFormat.styles";

const ui = formatsUi.socratic;

const lineOf = ({ speaker, text: turnText }: SocraticTurn): DialogueLine => ({ speaker, text: turnText });

/** The dialogue so far and the turn waiting for the learner, from the first turn onwards. */
function useSocraticDialogue(turns: readonly SocraticTurn[]) {
  const [firstTurn] = turns;
  const turnsById = new Map(turns.map((turn) => [turn.id, turn]));
  const [history, setHistory] = useState<DialogueLine[]>([lineOf(firstTurn)]);
  const [currentId, setCurrentId] = useState(firstTurn.id);

  const choose = ({ label, nextId, insight }: { label: string; nextId: string; insight: string }) => {
    const nextTurn = turnsById.get(nextId);
    const learnerLine: DialogueLine = { speaker: "Murid", text: label, insight };
    const additions = compact([learnerLine, nextTurn && lineOf(nextTurn)]);
    setHistory((lines) => [...lines, ...additions]);
    setCurrentId(nextId);
  };

  const advance = (nextId: string) => {
    const nextTurn = turnsById.get(nextId);
    if (!nextTurn) return;
    setHistory((lines) => [...lines, lineOf(nextTurn)]);
    setCurrentId(nextId);
  };

  const restart = () => {
    setHistory([lineOf(firstTurn)]);
    setCurrentId(firstTurn.id);
  };

  return { history, currentTurn: turnsById.get(currentId), choose, advance, restart };
}

function RestartButton({ hasStarted, onRestart }: { readonly hasStarted: boolean; readonly onRestart: () => void }) {
  if (!hasStarted) return null;
  return (
    <button type="button" onClick={onRestart} className={s.reset()}>
      <PiArrowsCounterClockwiseBold className="h-3.5 w-3.5" /> {ui.resetLabel}
    </button>
  );
}

export function SocraticFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, socratic } = topic;
  const { title, setting, turns } = socratic;
  const ornamentImage = topicOrnament(slug, "sokrates");
  const { history, currentTurn, choose, advance, restart } = useSocraticDialogue(turns);
  const bubbles = history.map((line, i) => <DialogueBubble key={i} line={line} />);

  return (
    <article className={container({ width: "3xl", pad: "top" })}>
      <header className="mb-6 space-y-5">
        <div className={s.headerRow()}>
          <div>
            <span className={eyebrow()}>
              <GiChatBubble className="h-4 w-4" /> {ui.eyebrow} · {ui.turnPrefix} {history.length}
            </span>
            <h1 className={heading({ level: "section", spacing: "normal" })}>{title}</h1>
            <p className={text({ tone: "muted", leading: "none", className: "mt-1" })}>{setting}</p>
          </div>
          <RestartButton hasStarted={history.length > 1} onRestart={restart} />
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "banner", rounded: "2xl" })} />
        </div>
      </header>

      <div className="space-y-4">{bubbles}</div>

      <CurrentTurnPanel turn={currentTurn} onChoose={choose} onAdvance={advance} />
    </article>
  );
}
