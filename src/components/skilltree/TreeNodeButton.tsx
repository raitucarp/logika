"use client";

import React, { createElement, memo } from "react";
import { range } from "lodash-es";
import { BUTTON_TYPE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import type { CurriculumNode } from "@/lib/curriculum/graph";
import type { MasteryLevel, NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { classPicturePositionOf, classTitleOf } from "@/lib/skills/skill-classes";
import { nodeCentre } from "./geometry";
import { RADIUS_BY_SIZE, nodeSize } from "./node-look";
import { partIcon } from "./realm-look";
import { masteryPip } from "./status.styles";
import {
  medal,
  medalFace,
  medalFrame,
  medalHalo,
  medalIcon,
  medalLabel,
  medalPicture,
  medalPip,
  medalPips,
} from "./medal.styles";

const { status: STATUS_LABEL } = skilltreeCopy;

/** Three pips for the list rows and the inspector: dijejak, dipahami, dikuasai. */
const PIP_LEVELS = range(1, 4);
const PIPS_CLASS_NAME = "flex items-center gap-0.5";

interface MasteryPipsProps {
  readonly level: MasteryLevel;
}

export const MasteryPips = ({ level }: MasteryPipsProps) => {
  const renderLevelPip = (pipLevel: number) => (
    <span key={pipLevel} className={masteryPip({ filled: level >= pipLevel })} />
  );
  const pips = PIP_LEVELS.map(renderLevelPip);
  return (
    <span className={PIPS_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS}>
      {pips}
    </span>
  );
};

interface MedalPipsProps {
  readonly level: MasteryLevel;
  readonly isUnpublished: boolean;
}

/** The three gem sockets on a medal, left off chapters not yet published. */
function MedalPips({ level, isUnpublished }: MedalPipsProps) {
  if (isUnpublished) return null;
  const renderMedalPip = (pipLevel: number) => (
    <span key={pipLevel} className={medalPip({ filled: level >= pipLevel })} />
  );
  const pips = PIP_LEVELS.map(renderMedalPip);
  return (
    <span className={medalPips()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      {pips}
    </span>
  );
}

const MEDAL_PICTURE_CLASS_NAME = medalPicture();

interface MedalEmblemProps {
  readonly id: string;
  readonly part: string;
  readonly size: ReturnType<typeof nodeSize>;
}

/** The chapter's class picture from the sprite sheet; the part's icon for a chapter without one. */
function MedalEmblem({ id, part, size }: MedalEmblemProps) {
  const backgroundPosition = classPicturePositionOf(id);
  if (!backgroundPosition) return createElement(partIcon(part), { className: medalIcon({ size }) });
  const pictureStyle = { backgroundPosition };
  return <span className={MEDAL_PICTURE_CLASS_NAME} style={pictureStyle} />;
}

interface TreeNodeButtonProps {
  readonly node: CurriculumNode;
  readonly status: NodeStatus;
  readonly level: MasteryLevel;
  readonly dimmed: boolean;
  readonly selected: boolean;
  /** Whether the camera is close enough to name a medal of this size. */
  readonly named: boolean;
  readonly onSelect: (id: string) => void;
  readonly onHover: (id: string | null) => void;
  readonly onFocus: (id: string) => void;
}

const TreeNodeButtonForTreeNodeButton = function ({
  node,
  status,
  level,
  dimmed,
  selected,
  named,
  onSelect,
  onHover,
  onFocus,
}: TreeNodeButtonProps) {
  const { id, name, part, optional: isOptional } = node;
  const size = nodeSize(node);
  const radius = RADIUS_BY_SIZE[size];
  const { x, y } = nodeCentre(id);
  const isUnpublished = status === "belum-terbit";
  const medalStyle = { left: x - radius, top: y - radius, width: radius * 2, height: radius * 2 };
  const classTitle = classTitleOf(id, name);
  const medalAria = `${classTitle}, ${name}, ${STATUS_LABEL[status]}`;
  const handleClick = () => onSelect(id);
  const handleMouseEnter = () => onHover(id);
  const clearHover = () => onHover(null);
  const handleFocus = () => onFocus(id);
  return (
    <button
      type={BUTTON_TYPE}
      data-tree-node={id}
      className={medal({ dimmed, faded: isUnpublished, selected })}
      style={medalStyle}
      aria-pressed={selected}
      aria-label={medalAria}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={clearHover}
      onFocus={handleFocus}
      onBlur={clearHover}
    >
      <span className={medalHalo({ status })} />
      <span className={medalFrame({ size, unpublished: isUnpublished, selected })}>
        <span className={medalFace({ status, optional: isOptional })}>
          <MedalEmblem id={id} part={part} size={size} />
        </span>
        <MedalPips level={level} isUnpublished={isUnpublished} />
      </span>
      <span className={medalLabel({ size, shown: named || selected })}>{classTitle}</span>
    </button>
  );
};

/** One chapter on the canvas: a medallion named by its class title, a halo by status and three gem sockets. */
export const TreeNodeButton = memo(TreeNodeButtonForTreeNodeButton);
