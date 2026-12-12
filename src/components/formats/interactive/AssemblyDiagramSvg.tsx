import React from "react";
import type { AssemblyStageVariant } from "@/data/topic-schema";
import { SpiceTrayDiagram } from "./diagrams/spice-tray";
import { LotusNestDiagram } from "./diagrams/lotus-nest";
import { BambooBeadsDiagram } from "./diagrams/bamboo-beads";
import { TwinPondsDiagram } from "./diagrams/twin-ponds";

interface AssemblyDiagramSvgProps {
  variant?: AssemblyStageVariant;
  stepNumber: number;
}

export function AssemblyDiagramSvg({
  variant = "spice-tray",
  stepNumber,
}: AssemblyDiagramSvgProps) {
  return (
    <div
      className="w-full sm:w-36 h-28 shrink-0 rounded-2xl flex items-center justify-center p-2.5"
      style={{
        backgroundColor: "var(--bg-canvas)",
        border: "1.5px solid var(--border-strong)",
      }}
    >
      <svg
        viewBox="0 0 120 84"
        className="w-full h-full"
        fill="none"
        stroke="var(--ink-primary)"
        strokeWidth="1.8"
      >
        {variant === "spice-tray" && <SpiceTrayDiagram stepNumber={stepNumber} />}
        {variant === "lotus-nest" && <LotusNestDiagram stepNumber={stepNumber} />}
        {variant === "bamboo-beads" && <BambooBeadsDiagram stepNumber={stepNumber} />}
        {variant === "twin-ponds" && <TwinPondsDiagram stepNumber={stepNumber} />}
      </svg>
    </div>
  );
}
