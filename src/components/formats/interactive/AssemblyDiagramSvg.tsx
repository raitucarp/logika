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
import { SteppedTerraceDiagram } from "./diagrams/stepped-terrace";
import { KinVillageDiagram } from "./diagrams/kin-village";
import { SpiceHarborDiagram } from "./diagrams/spice-harbor";
import { BanyanLineageDiagram } from "./diagrams/banyan-lineage";
import { RelationLoomDiagram } from "./diagrams/relation-loom";
import { RiceMillDiagram } from "./diagrams/rice-mill";
import { SamanRowDiagram } from "./diagrams/saman-row";
import { BatikPlotDiagram } from "./diagrams/batik-plot";
import { LontaraLedgerDiagram } from "./diagrams/lontara-ledger";
import { SagoLineDiagram } from "./diagrams/sago-line";
import { LighthouseCodesDiagram } from "./diagrams/lighthouse-codes";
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
        {variant === "stepped-terrace" && <SteppedTerraceDiagram stepNumber={stepNumber} />}
        {variant === "kin-village" && <KinVillageDiagram stepNumber={stepNumber} />}
        {variant === "spice-harbor" && <SpiceHarborDiagram stepNumber={stepNumber} />}
        {variant === "banyan-lineage" && <BanyanLineageDiagram stepNumber={stepNumber} />}
        {variant === "relation-loom" && <RelationLoomDiagram stepNumber={stepNumber} />}
        {variant === "rice-mill" && <RiceMillDiagram stepNumber={stepNumber} />}
        {variant === "saman-row" && <SamanRowDiagram stepNumber={stepNumber} />}
        {variant === "batik-plot" && <BatikPlotDiagram stepNumber={stepNumber} />}
        {variant === "lontara-ledger" && <LontaraLedgerDiagram stepNumber={stepNumber} />}
        {variant === "sago-line" && <SagoLineDiagram stepNumber={stepNumber} />}
        {variant === "lighthouse-codes" && <LighthouseCodesDiagram stepNumber={stepNumber} />}
      </svg>
    </div>
  );
}
