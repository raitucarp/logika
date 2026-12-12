import React from "react";
import type { AssemblyStageVariant } from "@/data/topic-schema";
import { SpiceTrayDiagram } from "./diagrams/spice-tray";
import { LotusNestDiagram } from "./diagrams/lotus-nest";
import { BambooBeadsDiagram } from "./diagrams/bamboo-beads";
import { TwinPondsDiagram } from "./diagrams/twin-ponds";
import { CoordinateBridgeDiagram } from "./diagrams/coordinate-bridge";
import { MirrorVortexDiagram } from "./diagrams/mirror-vortex";
import { ThreeObjectionsDiagram } from "./diagrams/three-objections";
import { WovenMatDiagram } from "./diagrams/woven-mat";
import { SevenBadgesDiagram } from "./diagrams/seven-badges";
import { assembly } from "./AssemblyFormat.styles";

interface AssemblyDiagramSvgProps {
  variant?: AssemblyStageVariant;
  stepNumber: number;
}

export function AssemblyDiagramSvg({
  variant = "spice-tray",
  stepNumber,
}: AssemblyDiagramSvgProps) {
  return (
    <div className={assembly.diagramFrame()}>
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
        {variant === "coordinate-bridge" && <CoordinateBridgeDiagram stepNumber={stepNumber} />}
        {variant === "mirror-vortex" && <MirrorVortexDiagram stepNumber={stepNumber} />}
        {variant === "three-objections" && <ThreeObjectionsDiagram stepNumber={stepNumber} />}
        {variant === "woven-mat" && <WovenMatDiagram stepNumber={stepNumber} />}
        {variant === "seven-badges" && <SevenBadgesDiagram stepNumber={stepNumber} />}
      </svg>
    </div>
  );
}
