"use client";

import { useState } from "react";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import { toggleArrow } from "./prop-relation-math";

/**
 * Click-to-draw state for an arrow graph: the first click picks a stall, the second toggles
 * the arrow from it (clicking the same stall twice toggles its loop).
 */
export function usePropRelation(domain: string[], initial: PropertiesArrow[]) {
  const [relation, setRelation] = useState<PropertiesArrow[]>(initial);
  const [selected, setSelected] = useState<string | null>(null);

  /** Returns the new relation when an arrow was toggled, `null` when the click only picked a stall. */
  const clickNode = (id: string): PropertiesArrow[] | null => {
    if (selected === null) {
      setSelected(id);
      return null;
    }
    const next = toggleArrow(domain, relation, selected, id);
    setRelation(next);
    setSelected(null);
    return next;
  };

  const replace = (next: PropertiesArrow[]) => {
    setRelation(next);
    setSelected(null);
  };

  return { relation, selected, clickNode, replace };
}
