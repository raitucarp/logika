import React from "react";
import { lab } from "./lab.styles";

interface LabelledRowProps {
  readonly label: string;
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly labelClassName?: string;
}

/** A group of controls or results, opened by its name. */
export function LabelledRow({ label, children, className, labelClassName = lab.label() }: LabelledRowProps) {
  return (
    <div className={className}>
      <span className={labelClassName}>{label}</span>
      {children}
    </div>
  );
}
