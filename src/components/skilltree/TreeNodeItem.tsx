"use client";

import React from "react";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { TreeNode } from "./types";
import { treeNode as s } from "./TreeNodeItem.styles";

export function TreeNodeItem({
  node,
  active,
  focused,
  selected,
  onHover,
  onFocusChange,
  onSelect,
  onClearSelection,
}: {
  node: TreeNode;
  active: boolean;
  focused: boolean;
  selected: boolean;
  onHover: (entering: boolean) => void;
  onFocusChange: (focused: boolean) => void;
  onSelect: () => void;
  onClearSelection: () => void;
}) {
  const baseR =
    node.tier === "keystone"
      ? 28
      : node.tier === "notable"
      ? 19
      : node.tier === "gateway"
      ? 13
      : node.tier === "locked"
      ? 10.5
      : 11.5;
  const r = baseR + (active || focused ? 2.5 : 0);
  const lit = node.completed || active;
  const state = node.completed ? "completed" : node.unlocked ? "unlocked" : "locked";
  const accentWhenLit = lit ? node.accentVar : undefined;

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${node.title} — ${node.subtitle}${node.completed ? ` ${skilltreeCopy.nodeAria.completedSuffix}` : node.unlocked ? "" : ` ${skilltreeCopy.nodeAria.lockedSuffix}`}`}
      aria-pressed={selected}
      transform={`translate(${node.x}, ${node.y})`}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelect();
        } else if (e.key === "Escape") {
          e.preventDefault();
          onClearSelection();
        }
      }}
      className={s.root()}
    >
      <title>{`${node.title} (${node.subtitle})`}</title>
      {focused && (
        <circle r={r + 10} fill="none" strokeWidth="2.4" strokeDasharray="4 3" className={s.focusRing()} />
      )}
      {(node.tier === "keystone" || node.tier === "notable") && (
        <circle
          r={r + 6.5}
          fill="none"
          stroke={accentWhenLit}
          strokeOpacity={lit ? 0.9 : 0.5}
          className={s.halo({ lit })}
          strokeWidth={node.tier === "keystone" ? 2 : 1.4}
          strokeDasharray={node.tier === "keystone" ? "5 4" : undefined}
        />
      )}
      <circle
        r={r}
        fill={node.completed ? node.accentVar : undefined}
        stroke={accentWhenLit}
        strokeWidth={active || focused ? 3 : node.tier === "keystone" ? 2.6 : 1.8}
        filter={lit ? "url(#almanac-glow)" : undefined}
        className={s.core({ state, lit })}
      />
      <circle
        r={r * 0.42}
        fill={state === "unlocked" ? node.accentVar : undefined}
        className={s.pip({ state })}
      />
      {node.tier === "keystone" && (
        <g transform="translate(0, 46)">
          <rect
            x="-88"
            y="-13"
            width="176"
            height="25"
            rx="12.5"
            stroke={accentWhenLit}
            strokeWidth="1.2"
            className={s.plate({ lit })}
          />
          <text x="0" y="3.5" textAnchor="middle" fontSize="11.5" fontWeight="700" className={s.label()}>
            {node.title.length > 24 ? `${node.title.slice(0, 22)}…` : node.title}
          </text>
        </g>
      )}
    </g>
  );
}
