"use client";

import React, { useState } from "react";
import { quadPath, type TreeEdge, type TreeHalo, type TreeNode } from "./types";
import { MedallionCenter } from "./MedallionCenter";
import { TreeNodeItem } from "./TreeNodeItem";
import { treeLayer as s } from "./TreeNodesLayer.styles";

export function TreeNodesLayer({
  nodes,
  edges,
  halos,
  nodeMap,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  onClearSelection,
}: {
  nodes: TreeNode[];
  edges: TreeEdge[];
  halos: TreeHalo[];
  nodeMap: Map<string, TreeNode>;
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onClearSelection: () => void;
}) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <>
      {[138, 228, 335, 448, 575].map((r) => (
        <circle
          key={r}
          cx="0"
          cy="0"
          r={r}
          fill="none"
          className={s.orbit()}
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray={r === 575 || r === 228 ? "5 9" : undefined}
        />
      ))}
      {halos.map((h, i) => (
        <circle
          key={i}
          cx={h.x}
          cy={h.y}
          r={h.r}
          fill={h.accentVar}
          fillOpacity="0.11"
          filter="url(#almanac-soft-halo)"
          pointerEvents="none"
        />
      ))}
      {edges.map((e) => {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) return null;
        return (
          <path
            key={e.id}
            d={quadPath(a.x, a.y, b.x, b.y, e.curveOffset)}
            fill="none"
            stroke={e.lit ? e.accentVar : undefined}
            className={s.edge({ lit: e.lit })}
            strokeOpacity={e.lit ? 0.95 : e.locked ? 0.28 : 0.65}
            strokeWidth={e.lit ? 3.2 : e.locked ? 1.4 : 2}
            strokeDasharray={e.locked ? "5 6" : undefined}
            filter={e.lit ? "url(#almanac-glow)" : undefined}
          />
        );
      })}
      <MedallionCenter />
      {nodes.map((node) => (
        <TreeNodeItem
          key={node.id}
          node={node}
          active={hoveredId === node.id || selectedId === node.id}
          focused={focusedId === node.id}
          selected={selectedId === node.id}
          onHover={(entering) => onHover(entering ? node.id : hoveredId === node.id ? null : hoveredId)}
          onFocusChange={(isFocused) => setFocusedId(isFocused ? node.id : focusedId === node.id ? null : focusedId)}
          onSelect={() => onSelect(node.id)}
          onClearSelection={onClearSelection}
        />
      ))}
    </>
  );
}
