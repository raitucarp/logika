"use client";

import { useState } from "react";
import { toggleArrow, type Arrow } from "./eqv-relation-math";

/**
 * Click-to-draw state for the kin board: the first click picks a house, the second toggles
 * the link from it (clicking the same house twice toggles its loop).
 */
export function useEqvRelation(domain: string[], initial: Arrow[]) {
  const [rel, setRel] = useState<Arrow[]>(initial);
  const [selected, setSelected] = useState<string | null>(null);

  const clickNode = (id: string) => {
    if (selected === null) {
      setSelected(id);
      return;
    }
    setRel(toggleArrow(domain, rel, selected, id));
    setSelected(null);
  };

  const replace = (next: Arrow[]) => {
    setRel(next);
    setSelected(null);
  };

  return { rel, selected, clickNode, replace };
}
