import React from "react";
import { map } from "lodash-es";
import { LegendItem } from "./LegendItem";

interface LegendEntry {
  readonly label: string;
  /** The look of the colour sample. */
  readonly swatch: string;
}

interface LabLegendProps {
  readonly entries: readonly LegendEntry[];
  readonly className: string;
  readonly itemClassName: string;
}

/** A drawing's whole legend: one colour sample and its meaning per entry. */
export function LabLegend({ entries, className, itemClassName }: LabLegendProps) {
  const renderLegendItem = ({ label, swatch }: LegendEntry) => (
    <LegendItem key={label} className={itemClassName} swatch={swatch} label={label} />
  );
  const legendItems = map(entries, renderLegendItem);
  return <div className={className}>{legendItems}</div>;
}
