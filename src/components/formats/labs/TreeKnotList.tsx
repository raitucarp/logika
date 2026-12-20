"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import { LabelledRow } from "./LabelledRow";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { tree } from "./TreesLabs.styles";

interface TreeKnotListProps {
  readonly label: string;
  readonly labels: string[];
  readonly none: string;
  readonly tone: "ancestors" | "parent" | "children" | "descendants";
}

/** A small labelled box of knot chips (ancestors, parent, successors or descendants of the picked knot). */
export function TreeKnotList({ label, labels, none, tone }: TreeKnotListProps) {
  const renderLabel = (label: string, index: number) => {
    const knotKey = `${label}-${index}`;
    const knotClassName = tree.chip({ lit: tone === "children" });
    return (
      <span key={knotKey} className={knotClassName}>
        {label}
      </span>
    );
  };
  const knotChips = isEmpty(labels) ? <span className={lab.label()}>{none}</span> : map(labels, renderLabel);
  return (
    <LabelledRow className={tree.list({ tone })} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={tree.chips()}>{knotChips}</div>
    </LabelledRow>
  );
}
