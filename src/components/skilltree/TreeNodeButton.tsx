"use client";

import React, { createElement, memo } from "react";
import { range } from "lodash-es";
import { BUTTON_TYPE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import type { CurriculumNode } from "@/lib/curriculum/graph";
import type { MasteryLevel, NodeStatus } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { nodeCentre } from "./geometry";
import { SIZE_R, nodeSize } from "./node-look";
import { partIcon } from "./realm-look";
import { masteryPip } from "./status.styles";
import { medal, medalFace, medalFrame, medalHalo, medalIcon, medalLabel, medalPip, medalPips } from "./medal.styles";

const { status: STATUS_LABEL } = skilltreeCopy;

/** Three pips for the list rows and the inspector: dijejak, dipahami, dikuasai. */
const PIP_LEVELS = range(1, 4);
const PIPS_CLASS_NAME = "flex items-center gap-0.5";

export const MasteryPips = ({ level }: { readonly level: MasteryLevel }) => {
  const pips = PIP_LEVELS.map((pipLevel) => <span key={pipLevel} className={masteryPip({ filled: level >= pipLevel })} />);
  return (
    <span className={PIPS_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS}>
      {pips}
    </span>
  );
};

/** The three gem sockets on a medal, left off chapters not yet published. */
function MedalPips({ level, isUnpublished }: { readonly level: MasteryLevel; readonly isUnpublished: boolean }) {
  if (isUnpublished) return null;
  const pips = PIP_LEVELS.map((pipLevel) => <span key={pipLevel} className={medalPip({ filled: level >= pipLevel })} />);
  return (
    <span className={medalPips()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      {pips}
    </span>
  );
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

/** One chapter on the canvas: a medallion with its realm's landmark, a halo by status and three gem sockets. */
export const TreeNodeButton = memo(function TreeNodeButton({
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
  const r = SIZE_R[size];
  const { x, y } = nodeCentre(id);
  const isUnpublished = status === "belum-terbit";
  const medalStyle = { left: x - r, top: y - r, width: r * 2, height: r * 2 };
  const medalAria = `${name}, ${STATUS_LABEL[status]}`;
  const realmIcon = createElement(partIcon(part), { className: medalIcon({ size }) });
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
        <span className={medalFace({ status, optional: isOptional })}>{realmIcon}</span>
        <MedalPips level={level} isUnpublished={isUnpublished} />
      </span>
      <span className={medalLabel({ size, shown: named || selected })}>{name}</span>
    </button>
  );
});
