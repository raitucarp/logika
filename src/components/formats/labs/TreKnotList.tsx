"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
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
    map(labels, (l, i) => <span key={`${l}-${i}`} className={tre.chip({ lit: tone === "children" })}>{l}</span>)
  );
  return (
    <div className={tre.list({ tone })}>
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={tre.chips()}>
        {knotChips}
      </div>
    </div>
  );
}
