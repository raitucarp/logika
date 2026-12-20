"use client";

import { useState } from "react";
import { toggleArrow, type Arrow } from "./equivalence-arrows";

/**
 * Click-to-draw state for the kin board: the first click picks a house, the second toggles
 * the link from it (clicking the same house twice toggles its loop).
 */
export function useEquivalenceRelation(domain: string[], initial: Arrow[]) {
  const [relation, setRelation] = useState<Arrow[]>(initial);
  const [selected, setSelected] = useState<string | null>(null);

  const clickNode = (id: string) => {
    if (selected === null) {
      setSelected(id);
      return;
    }
    setRelation(toggleArrow(domain, relation, selected, id));
    setSelected(null);
  };

  const replace = (next: Arrow[]) => {
    setRelation(next);
    setSelected(null);
  };

  return { relation, selected, clickNode, replace };
}
