"use client";

import React from "react";
import { map } from "lodash-es";
import type { CutLegend } from "@/data/schema/cuts-lab";
import { LegendItem } from "./LegendItem";
import { cut } from "./CutsLabs.styles";

type Kind = "member" | "outside" | "endIn" | "endOut";

const KINDS = ["member", "outside", "endIn", "endOut"] as const;

interface CutLegendRowProps {
  readonly legend: CutLegend;
}

/** Colour key under a number line: submerged, dry, an end that belongs and one that does not. */
export function CutLegendRow({ legend }: CutLegendRowProps) {
  const renderLegendItem = (kind: Kind) => (
    <LegendItem key={kind} className={cut.legendItem()} swatch={cut.swatch({ kind })} label={legend[kind]} />
  );
  const legendItems = map(KINDS, renderLegendItem);
  return <div className={cut.legend()}>{legendItems}</div>;
}
