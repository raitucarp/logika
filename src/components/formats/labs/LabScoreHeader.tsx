import React from "react";
import { LabHeading, type LabHeadingProps } from "./LabHeading";
import { LAB_BADGES, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

interface LabScoreHeaderProps {
  readonly heading: Omit<LabHeadingProps, "tone">;
  /** What the badge counts. */
  readonly children: React.ReactNode;
}

/** The opening of a lab card that keeps a count: its heading, and the count in a badge. */
export function LabScoreHeader({ heading: { eyebrow, title, hint }, children }: LabScoreHeaderProps) {
  return (
    <div className={lab.headerRow()}>
      <LabHeading tone={LAB_TONES.secondary} eyebrow={eyebrow} title={title} hint={hint} />
      <span className={LAB_BADGES.solid}>{children}</span>
    </div>
  );
}
