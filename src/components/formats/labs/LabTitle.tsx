import React from "react";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";

interface LabTitleProps {
  readonly eyebrow: string;
  readonly title: string;
  /** The look of the eyebrow, one of LAB_EYEBROWS. */
  readonly look: string;
}

/** The number and the title of a lab whose introduction stands apart. */
export function LabTitle({ eyebrow, title, look }: LabTitleProps) {
  return (
    <div>
      <span className={look}>{eyebrow}</span>
      <h2 className={lab.title()}>
        <RichMathText text={title} />
      </h2>
    </div>
  );
}
