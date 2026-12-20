import React from "react";
import { RichMathText } from "@/components/RichMathText";

interface RichLineProps {
  readonly text: string;
  readonly className?: string;
}

/** One paragraph of a lab's copy, with its formulas set as mathematics. */
export function RichLine({ text, className }: RichLineProps) {
  return (
    <p className={className}>
      <RichMathText text={text} />
    </p>
  );
}
