import React from "react";
import type { RelationSetMaterialConfiguration } from "@/data/schema/relation-set-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabHeading } from "./LabHeading";
import { LAB_BADGES, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

interface RelationSetWeaveHeaderProps {
  readonly configuration: RelationSetMaterialConfiguration;
  readonly isDone: boolean;
}

/** The weave's heading, with a badge once every tile is raised. */
export function RelationSetWeaveHeader({ configuration, isDone }: RelationSetWeaveHeaderProps) {
  const doneBadge = isDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={configuration.doneBadge} />
    </span>
  ) : null;
  return (
    <div className={lab.headerRow()}>
      <LabHeading
        tone={LAB_TONES.gold}
        eyebrow={configuration.eyebrow}
        title={configuration.title}
        hint={configuration.hint}
      />
      {doneBadge}
    </div>
  );
}
