"use client";

import React from "react";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import type { MasteryLevel, NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { nodeCentre } from "./geometry";
import { SIZE_R, nodeSize } from "./node-look";
import { MasteryPips } from "./TreeNodeButton";
import { statusChip } from "./status.styles";
import { treeTooltip as s } from "./TreeTooltip.styles";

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
}

/** The chapter's realm, its Indonesian name and the textbook's own. */
function CardHead({ id }: Pick<TreeTooltipProps, "id">) {
  const { part, name, title } = NODE_BY_ID[id];
  const realmName = catalogPartOf(part)?.realmName ?? part;
  return (
    <div className={s.header()}>
      <span className={s.realm()}>{realmName}</span>
      <span className={s.name()}>{name}</span>
      <span className={s.original()}>{title}</span>
    </div>
  );
}

/** Where the learner stands in the chapter, and how much of it is published. */
function CardBody({ id, status, level }: Omit<TreeTooltipProps, "below">) {
  const { sections } = NODE_BY_ID[id];
  const topicsLine = `${PUBLISHED_SECTIONS[id]?.length ?? 0}/${sections.length} ${tree.tooltipTopics}`;
  return (
    <div className={s.body()}>
      <span className={s.row()}>
        <span className={statusChip({ status })}>{STATUS_LABEL[status]}</span>
        <MasteryPips level={level} />
      </span>
      <span className={s.text()}>{statusHint[status]}</span>
      <span className={s.meta()}>{topicsLine}</span>
      <span className={s.hint()}>{tree.tooltipHint}</span>
    </div>
  );
}

/** The hover card of a game tree: it floats above the chapter and keeps its size at any zoom. */
export function TreeTooltip({ id, status, level, below: isBelow }: TreeTooltipProps) {
  const { x, y } = nodeCentre(id);
  const gap = SIZE_R[nodeSize(NODE_BY_ID[id])] + MEDAL_GAP;
  const cardStyle = { left: x, top: isBelow ? y + gap + BELOW_DROP : y - gap };
  return (
    <div className={s.root({ below: isBelow })} style={cardStyle} role={CARD_ROLE}>
      <CardHead id={id} />
      <CardBody id={id} status={status} level={level} />
    </div>
  );
}
