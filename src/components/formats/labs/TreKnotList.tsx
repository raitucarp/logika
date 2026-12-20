"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import { LabelledRow } from "./LabelledRow";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { tre } from "./TreesLabs.styles";

interface TreKnotListProps {
  readonly label: string;
  readonly labels: string[];
  readonly none: string;
  readonly tone: "ancestors" | "parent" | "children" | "descendants";
}

/** A small labelled box of knot chips (ancestors, parent, successors or descendants of the picked knot). */
export function TreKnotList({ label, labels, none, tone }: TreKnotListProps) {
  const knotChips = isEmpty(labels) ? (
    <span className={lab.label()}>{none}</span>
  ) : (
    map(labels, (l, i) => {
      const knotKey = `${l}-${i}`;
      const knotClassName = tre.chip({ lit: tone === "children" });
      return (
        <span key={knotKey} className={knotClassName}>
          {l}
        </span>
      );
    })
  );
  return (
    <LabelledRow className={tre.list({ tone })} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={tre.chips()}>{knotChips}</div>
    </LabelledRow>
  );
}
