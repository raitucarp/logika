"use client";

import React, { useState } from "react";
import { compact } from "lodash-es";
import { GiChatBubble } from "react-icons/gi";
import { PiArrowsCounterClockwiseBold } from "react-icons/pi";
import type { SocraticTurn, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { CurrentTurnPanel, DialogueBubble, type DialogueLine } from "./SocraticParts";
import { socratic as s } from "./SocraticFormat.styles";

const ui = formatsUi.socratic;
const CLASS_NAMES = {
  root: container({ width: "3xl", pad: "top" }),
  header: "mb-6 space-y-5",
  eyebrow: eyebrow(),
  title: heading({ level: "section", spacing: "normal" }),
  setting: text({ tone: "muted", leading: "none", className: "mt-1" }),
  bannerFrame: surface({ padding: "frame", clip: true }),
  banner: coverImage({ height: "banner", rounded: "2xl" }),
  dialogue: "space-y-4",
} as const;

const lineOf = ({ speaker, text: turnText }: SocraticTurn): DialogueLine => ({ speaker, text: turnText });

/** A turn with nothing to answer and nowhere to go on to ends the dialogue. */
const reportIfLast = (turn?: SocraticTurn) => {
  const isLastTurn = turn && !turn.nextId && !turn.choices?.length;
  if (isLastTurn) trackActivity("finish", { question_id: turn.id });
};

/** The dialogue so far and the turn waiting for the learner, from the first turn onwards. */
function useSocraticDialogue(turns: readonly SocraticTurn[]) {
  const [firstTurn] = turns;
  const turnsById = new Map(turns.map((turn) => [turn.id, turn]));
  const [history, setHistory] = useState<DialogueLine[]>([lineOf(firstTurn)]);
  const [currentId, setCurrentId] = useState(firstTurn.id);

  const choose = ({ label, nextId, insight }: { label: string; nextId: string; insight: string }) => {
    const nextTurn = turnsById.get(nextId);
    trackActivity("answer", { question_id: currentId, answer: label });
    reportIfLast(nextTurn);
    const learnerLine: DialogueLine = { speaker: "Murid", text: label, insight };
    const additions = compact([learnerLine, nextTurn && lineOf(nextTurn)]);
    setHistory((lines) => [...lines, ...additions]);
    setCurrentId(nextId);
  };

  const advance = (nextId: string) => {
    const nextTurn = turnsById.get(nextId);
    if (!nextTurn) return;
    trackActivity("continue", { question_id: nextId });
    reportIfLast(nextTurn);
    setHistory((lines) => [...lines, lineOf(nextTurn)]);
    setCurrentId(nextId);
  };

  const restart = () => {
    trackActivity("restart", { question_id: currentId });
    setHistory([lineOf(firstTurn)]);
    setCurrentId(firstTurn.id);
  };

  return { history, currentTurn: turnsById.get(currentId), choose, advance, restart };
}

function RestartButton({ hasStarted, onRestart }: { readonly hasStarted: boolean; readonly onRestart: () => void }) {
  if (!hasStarted) return null;
  return (
    <button type={BUTTON_TYPE} onClick={onRestart} className={s.reset()}>
      <PiArrowsCounterClockwiseBold className={ICON_SIZES.sm} /> {ui.resetLabel}
    </button>
  );
}

interface DialogueTitleProps {
  readonly socratic: TopicContent["socratic"];
  readonly turnCount: number;
}

const DialogueTitle = ({ socratic: { title, setting }, turnCount }: DialogueTitleProps) => (
  <div>
    <span className={CLASS_NAMES.eyebrow}>
      <GiChatBubble className={ICON_SIZES.md} /> {ui.eyebrow} · {ui.turnPrefix} {turnCount}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.setting}>{setting}</p>
  </div>
);

const DialogueBanner = ({ slug }: Pick<TopicContent, "slug">) => {
  const ornamentImage = topicOrnament(slug, "sokrates");
  return (
    <div className={CLASS_NAMES.bannerFrame}>
      <img src={ornamentImage} alt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  );
};

/** The topic as a conversation with Socrates that the learner steers by answering. */
export function SocraticFormat({ topic: { slug, socratic } }: { readonly topic: TopicContent }) {
  const { turns } = socratic;
  const { history, currentTurn, choose, advance, restart } = useSocraticDialogue(turns);
  const hasStarted = history.length > 1;
  const bubbles = history.map((line, lineIndex) => <DialogueBubble key={lineIndex} line={line} />);

  return (
    <article className={CLASS_NAMES.root}>
      <header className={CLASS_NAMES.header}>
        <div className={s.headerRow()}>
          <DialogueTitle socratic={socratic} turnCount={history.length} />
          <RestartButton hasStarted={hasStarted} onRestart={restart} />
        </div>
        <DialogueBanner slug={slug} />
      </header>

      <div className={CLASS_NAMES.dialogue}>{bubbles}</div>

      <CurrentTurnPanel turn={currentTurn} onChoose={choose} onAdvance={advance} />
    </article>
  );
}
