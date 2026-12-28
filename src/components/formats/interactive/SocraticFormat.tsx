"use client";

import React, { useState } from "react";
import { compact, map } from "lodash-es";
import { GiChatBubble } from "react-icons/gi";
import { PiArrowsCounterClockwiseBold } from "react-icons/pi";
import type { SocraticTurn, TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { CurrentTurnPanel, DialogueBubble, type DialogueLine } from "./SocraticParts";
import { socratic as socraticStyles } from "./SocraticFormat.styles";
import { Article, Box, Header } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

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

interface ChooseInput {
  label: string;
  nextId: string;
  insight: string;
}

/** The dialogue so far and the turn waiting for the learner, from the first turn onwards. */
function useSocraticDialogue(turns: readonly SocraticTurn[]) {
  const [firstTurn] = turns;
  const pairTurnWithId = (turn: SocraticTurn): [string, SocraticTurn] => [turn.id, turn];
  const turnsById = new Map(map(turns, pairTurnWithId));
  const [history, setHistory] = useState<DialogueLine[]>([lineOf(firstTurn)]);
  const [currentId, setCurrentId] = useState(firstTurn.id);

  const choose = ({ label, nextId, insight }: ChooseInput) => {
    const nextTurn = turnsById.get(nextId);
    trackActivity("answer", { question_id: currentId, answer: label });
    reportIfLast(nextTurn);
    const learnerLine: DialogueLine = { speaker: "Murid", text: label, insight };
    const additions = compact([learnerLine, nextTurn && lineOf(nextTurn)]);
    const appendAdditions = (lines: DialogueLine[]): DialogueLine[] => [...lines, ...additions];
    setHistory(appendAdditions);
    setCurrentId(nextId);
  };

  const advance = (nextId: string) => {
    const nextTurn = turnsById.get(nextId);
    if (!nextTurn) return;
    trackActivity("continue", { question_id: nextId });
    reportIfLast(nextTurn);
    const appendNextLine = (lines: DialogueLine[]): DialogueLine[] => [...lines, lineOf(nextTurn)];
    setHistory(appendNextLine);
    setCurrentId(nextId);
  };

  const restart = () => {
    trackActivity("restart", { question_id: currentId });
    setHistory([lineOf(firstTurn)]);
    setCurrentId(firstTurn.id);
  };

  return { history, currentTurn: turnsById.get(currentId), choose, advance, restart };
}

interface RestartButtonProps {
  readonly hasStarted: boolean;
  readonly onRestart: () => void;
}

function RestartButton({ hasStarted, onRestart }: RestartButtonProps) {
  if (!hasStarted) return null;
  return (
    <button type={BUTTON_TYPE} onClick={onRestart} className={socraticStyles.reset()}>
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
      <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
    </div>
  );
};

interface SocraticFormatProps {
  readonly topic: TopicFor<"socratic">;
}

/** The topic as a conversation with Socrates that the learner steers by answering. */
export function SocraticFormat({ topic: { slug, socratic } }: SocraticFormatProps) {
  const { turns } = socratic;
  const { history, currentTurn, choose, advance, restart } = useSocraticDialogue(turns);
  const hasStarted = history.length > 1;
  const renderBubble = (line: DialogueLine, lineIndex: number) => <DialogueBubble key={lineIndex} line={line} />;
  const bubbles = map(history, renderBubble);

  return (
    <Article className={CLASS_NAMES.root}>
      <Header className={CLASS_NAMES.header}>
        <Box className={socraticStyles.headerRow()}>
          <DialogueTitle socratic={socratic} turnCount={history.length} />
          <RestartButton hasStarted={hasStarted} onRestart={restart} />
        </Box>
        <DialogueBanner slug={slug} />
      </Header>

      <Box className={CLASS_NAMES.dialogue}>{bubbles}</Box>

      <CurrentTurnPanel turn={currentTurn} onChoose={choose} onAdvance={advance} />
    </Article>
  );
}
