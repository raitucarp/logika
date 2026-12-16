"use client";

import React from "react";
import { map } from "lodash-es";
import type { CutLegend } from "@/data/schema/cuts-lab";
import { cut } from "./CutsLabs.styles";

const KINDS = ["member", "outside", "endIn", "endOut"] as const;

/** Colour key under a number line: submerged, dry, an end that belongs and one that does not. */
export function CutLegendRow({ legend }: { legend: CutLegend }) {
  return (
    <div className={cut.legend()}>
      {map(KINDS, (k) => (
        <span key={k} className={cut.legendItem()}>
          <span className={cut.swatch({ kind: k })} />
          {legend[k]}
        </span>
      ))}
    </div>
  );
}
