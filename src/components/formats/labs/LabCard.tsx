import React from "react";
import { LabHeading, type LabHeadingProps } from "./LabHeading";
import { LAB_LOOKS } from "./lab-looks";

interface LabCardProps extends Pick<LabHeadingProps, "tone"> {
  /** The lab's copy: its number, its title and what to try. */
  readonly heading: Pick<LabHeadingProps, "eyebrow" | "title" | "hint">;
  readonly children: React.ReactNode;
}

/** The frame of one lab: a card that opens with its heading. */
export function LabCard({ tone, heading: { eyebrow, title, hint }, children }: LabCardProps) {
  return (
    <section className={LAB_LOOKS.card}>
      <LabHeading tone={tone} eyebrow={eyebrow} title={title} hint={hint} />
      {children}
    </section>
  );
}
