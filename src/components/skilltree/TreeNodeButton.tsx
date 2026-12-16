"use client";

import React, { createElement, memo } from "react";
import { range } from "lodash-es";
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
export const MasteryPips = ({ level }: { level: MasteryLevel }) => (
  <span className="flex items-center gap-0.5" aria-hidden>
    {range(1, 4).map((i) => (
      <span key={i} className={masteryPip({ filled: level >= i })} />
    ))}
  </span>
);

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
}: {
  node: CurriculumNode;
  status: NodeStatus;
  level: MasteryLevel;
  dimmed: boolean;
  selected: boolean;
  /** Whether the camera is close enough to name a medal of this size. */
  named: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onFocus: (id: string) => void;
}) {
  const size = nodeSize(node);
  const r = SIZE_R[size];
  const c = nodeCentre(node.id);
  const unpublished = status === "belum-terbit";
  return (
    <button
      type="button"
      data-tree-node={node.id}
      className={medal({ dimmed, faded: unpublished, selected })}
      style={{ left: c.x - r, top: c.y - r, width: r * 2, height: r * 2 }}
      aria-pressed={selected}
      aria-label={`${node.name}, ${STATUS_LABEL[status]}`}
      onClick={() => onSelect(node.id)}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onFocus(node.id)}
      onBlur={() => onHover(null)}
    >
      <span className={medalHalo({ status })} />
      <span className={medalFrame({ size, unpublished, selected })}>
        <span className={medalFace({ status, optional: node.optional })}>
          {createElement(partIcon(node.part), { className: medalIcon({ size }) })}
        </span>
        {!unpublished && (
          <span className={medalPips()} aria-hidden>
            {range(1, 4).map((i) => (
              <span key={i} className={medalPip({ filled: level >= i })} />
            ))}
          </span>
        )}
      </span>
      <span className={medalLabel({ size, shown: named || selected })}>
        {node.name}
      </span>
    </button>
  );
});
