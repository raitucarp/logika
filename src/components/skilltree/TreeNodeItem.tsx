"use client";

import React from "react";
import type { TreeNode } from "./types";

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

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${node.title} — ${node.subtitle}${node.completed ? " (Tuntas)" : node.unlocked ? "" : " (Terkunci)"}`}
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
      className="focus:outline-none cursor-pointer"
    >
      <title>{`${node.title} (${node.subtitle})`}</title>
      {focused && (
        <circle r={r + 10} fill="none" stroke="var(--accent-gold)" strokeWidth="2.4" strokeDasharray="4 3" />
      )}
      {(node.tier === "keystone" || node.tier === "notable") && (
        <circle
          r={r + 6.5}
          fill="none"
          stroke={node.completed || active ? node.accentVar : "var(--border-strong)"}
          strokeOpacity={node.completed || active ? 0.9 : 0.5}
          strokeWidth={node.tier === "keystone" ? 2 : 1.4}
          strokeDasharray={node.tier === "keystone" ? "5 4" : undefined}
        />
      )}
      <circle
        r={r}
        fill={node.completed ? node.accentVar : node.unlocked ? "var(--bg-surface)" : "var(--bg-elevated)"}
        stroke={
          node.completed || active
            ? node.accentVar
            : node.unlocked
            ? "var(--border-strong)"
            : "var(--border-hairline)"
        }
        strokeWidth={active || focused ? 3 : node.tier === "keystone" ? 2.6 : 1.8}
        filter={node.completed || active ? "url(#almanac-glow)" : undefined}
      />
      <circle
        r={r * 0.42}
        fill={node.completed ? "var(--bg-surface)" : node.unlocked ? node.accentVar : "var(--ink-muted)"}
        opacity={node.completed ? 0.95 : node.unlocked ? 0.85 : 0.42}
      />
      {node.tier === "keystone" && (
        <g transform="translate(0, 46)">
          <rect
            x="-88"
            y="-13"
            width="176"
            height="25"
            rx="12.5"
            fill="var(--bg-surface)"
            stroke={node.completed || active ? node.accentVar : "var(--border-strong)"}
            strokeWidth="1.2"
          />
          <text x="0" y="3.5" textAnchor="middle" fill="var(--ink-primary)" fontSize="11.5" fontWeight="700">
            {node.title.length > 24 ? `${node.title.slice(0, 22)}…` : node.title}
          </text>
        </g>
      )}
    </g>
  );
}
