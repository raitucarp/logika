import React from "react";
import { lab } from "./lab.styles";
import { LAB_LOOKS } from "./lab-looks";

interface StageCaptionsProps {
  /** What to do with the stage. */
  readonly hint: string;
  /** The name of the thing in focus, or null when nothing is. */
  readonly tag: string | null;
}

/** The two captions of a 3D stage: how to use it, then what is in focus. */
export function StageCaptions({ hint, tag }: StageCaptionsProps) {
  const tagCaption = tag !== null ? <span className={LAB_LOOKS.stageTag}>{tag}</span> : null;
  return (
    <>
      <span className={lab.stageCaption()}>{hint}</span>
      {tagCaption}
    </>
  );
}
