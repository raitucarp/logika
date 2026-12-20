"use client";

import React from "react";
import { NODE_BY_ID, PUBLISHED_SECTIONS, catalogPartOf } from "@/lib/curriculum/graph";
import type { MasteryLevel, NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { nodeCentre } from "./geometry";
import { RADIUS_BY_SIZE, nodeSize } from "./node-look";
import { MasteryPips } from "./TreeNodeButton";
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
}

/** The chapter's realm, its Indonesian name and the textbook's own. */
function CardHead({ id }: Pick<TreeTooltipProps, "id">) {
  const { part, name, title } = NODE_BY_ID[id];
  const realmName = catalogPartOf(part)?.realmName ?? part;
  return (
    <div className={treeTooltipStyles.header()}>
      <span className={treeTooltipStyles.realm()}>{realmName}</span>
      <span className={treeTooltipStyles.name()}>{name}</span>
      <span className={treeTooltipStyles.original()}>{title}</span>
    </div>
  );
}

/** Where the learner stands in the chapter, and how much of it is published. */
function CardBody({ id, status, level }: Omit<TreeTooltipProps, "below">) {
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

/** The hover card of a game tree: it floats above the chapter and keeps its size at any zoom. */
export function TreeTooltip({ id, status, level, below: isBelow }: TreeTooltipProps) {
  const { x, y } = nodeCentre(id);
  const gap = RADIUS_BY_SIZE[nodeSize(NODE_BY_ID[id])] + MEDAL_GAP;
  const cardStyle = { left: x, top: isBelow ? y + gap + BELOW_DROP : y - gap };
  return (
    <div className={treeTooltipStyles.root({ below: isBelow })} style={cardStyle} role={CARD_ROLE}>
      <CardHead id={id} />
      <CardBody id={id} status={status} level={level} />
    </div>
  );
}
