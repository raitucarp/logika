import React from "react";

interface LegendItemProps {
  readonly label: string;
  /** The look of the colour sample. */
  readonly swatch: string;
  readonly className?: string;
}

/** One entry of a drawing's legend: the colour, then what it stands for. */
export function LegendItem({ label, swatch, className }: LegendItemProps) {
  return (
    <span className={className}>
      <span className={swatch} />
      {label}
    </span>
  );
}
