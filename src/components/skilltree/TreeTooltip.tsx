"use client";

import React from "react";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import { classTitleOf, partClassOf } from "@/lib/skills/skill-classes";
import type { MasteryLevel, NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { abilityLine } from "./ability-line";
import { nodeCentre } from "./geometry";
import { RADIUS_BY_SIZE, nodeSize } from "./node-look";
import { MasteryPips } from "./MasteryPips";
import { statusChip } from "./status.styles";
import { treeTooltip as treeTooltipStyles } from "./TreeTooltip.styles";

const { tree, status: STATUS_LABEL, statusHint } = skilltreeCopy;

/** Space between the medal's edge and the card, and the extra drop of a card hung below. */
const MEDAL_GAP = 14;
const BELOW_DROP = 26;
const CARD_ROLE = "tooltip";

interface TreeTooltipProps {
  readonly id: string;
  readonly status: NodeStatus;
  readonly level: MasteryLevel;
  readonly below: boolean;
  /** What the chapter lets the reader do, or null until the skill files have arrived. */
  readonly ability: string | null;
}

type CardHeadProps = Pick<TreeTooltipProps, "id" | "ability">;
type CardBodyProps = Omit<TreeTooltipProps, "below" | "ability">;

/** The part's and the chapter's class titles, what the chapter lets the reader do, and the chapter's two names. */
function CardHead({ id, ability }: CardHeadProps) {
  const { part, name, title } = NODE_BY_ID[id];
  const classTitle = classTitleOf(id, name);
  const chapterLine = `${name} · ${title}`;
  const partClass = partClassOf(part, catalogPartOf(part)?.realmName ?? part);
  const abilityText =
    ability === null ? null : <span className={treeTooltipStyles.ability()}>{abilityLine(ability)}</span>;
  return (
    <div className={treeTooltipStyles.header()}>
      <span className={treeTooltipStyles.realm()}>{partClass}</span>
      <span className={treeTooltipStyles.name()}>{classTitle}</span>
      {abilityText}
      <span className={treeTooltipStyles.original()}>{chapterLine}</span>
    </div>
  );
}

/** Where the learner stands in the chapter, and how much of it is published. */
function CardBody({ id, status, level }: CardBodyProps) {
  const { sections } = NODE_BY_ID[id];
  const topicsLine = `${PUBLISHED_SECTIONS[id]?.length ?? 0}/${sections.length} ${tree.tooltipTopics}`;
  return (
    <div className={treeTooltipStyles.body()}>
      <span className={treeTooltipStyles.row()}>
        <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
        <MasteryPips level={level} />
      </span>
      <span className={treeTooltipStyles.text()}>{statusHint[status]}</span>
      <span className={treeTooltipStyles.meta()}>{topicsLine}</span>
      <span className={treeTooltipStyles.hint()}>{tree.tooltipHint}</span>
    </div>
  );
}

type TooltipBoxProps = React.PropsWithChildren<{ readonly isBelow: boolean; readonly cardStyle: React.CSSProperties }>;

const TooltipBox = ({ isBelow, cardStyle, children }: TooltipBoxProps) => (
  <div className={treeTooltipStyles.root({ below: isBelow })} style={cardStyle} role={CARD_ROLE}>
    {children}
  </div>
);

/** The hover card of a game tree: it floats above the chapter and keeps its size at any zoom. */
export function TreeTooltip({ id, status, level, below: isBelow, ability }: TreeTooltipProps) {
  const { x, y } = nodeCentre(id);
  const gap = RADIUS_BY_SIZE[nodeSize(NODE_BY_ID[id])] + MEDAL_GAP;
  const cardStyle = { left: x, top: isBelow ? y + gap + BELOW_DROP : y - gap };
  return (
    <TooltipBox isBelow={isBelow} cardStyle={cardStyle}>
      <CardHead id={id} ability={ability} />
      <CardBody id={id} status={status} level={level} />
    </TooltipBox>
  );
}
