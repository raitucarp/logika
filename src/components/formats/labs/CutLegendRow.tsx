"use client";

import React from "react";
import { map } from "lodash-es";
import type { CutLegend } from "@/data/schema/cuts-lab";
import { LegendItem } from "./LegendItem";
import { cut } from "./CutsLabs.styles";

const KINDS = ["member", "outside", "endIn", "endOut"] as const;

/** Colour key under a number line: submerged, dry, an end that belongs and one that does not. */
export function CutLegendRow({ legend }: { readonly legend: CutLegend }) {
  const legendItems = map(KINDS, (k) => (
    <LegendItem key={k} className={cut.legendItem()} swatch={cut.swatch({ kind: k })} label={legend[k]} />
  ));
  return <div className={cut.legend()}>{legendItems}</div>;
}
