import React from "react";
import { MathTex } from "@/components/MathTex";

interface FormulaBoxProps {
  readonly tex: string;
  readonly className?: string;
}

/** A formula on a line of its own. */
export function FormulaBox({ tex, className }: FormulaBoxProps) {
  return (
    <div className={className}>
      <MathTex tex={tex} />
    </div>
  );
}
