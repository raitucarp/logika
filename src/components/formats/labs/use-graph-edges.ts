"use client";

import { useState } from "react";
import type { GraphEdge } from "@/data/schema/graphs-lab";
import { toggleEdge } from "./graph-graph-math";

/**
 * Click-to-draw state for a harbour map: the first click picks a harbour, the second toggles the
 * lane from it (the same harbour twice toggles its loop). `order` keeps E listed row by row.
 */
export function useGraphEdges(order: string[], initial: GraphEdge[]) {
  const [edges, setEdges] = useState<GraphEdge[]>(initial);
  const [selected, setSelected] = useState<string | null>(null);

  const clickNode = (id: string) => {
    if (selected === null) {
      setSelected(id);
      return;
    }
    setEdges(toggleEdge(order, edges, selected, id));
    setSelected(null);
  };

  const toggle = (from: string, to: string) => setEdges(toggleEdge(order, edges, from, to));

  const replace = (next: GraphEdge[]) => {
    setEdges(next);
    setSelected(null);
  };

  return { edges, selected, clickNode, toggle, replace, unselect: () => setSelected(null) };
}
