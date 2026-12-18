import { createElement } from "react";
import type { AssemblyStageVariant } from "@/data/topic-schema";
import { ASSEMBLY_DIAGRAMS } from "./diagrams";
import { assembly } from "./AssemblyFormat.styles";

interface AssemblyDiagramSvgProps {
  readonly variant?: AssemblyStageVariant;
  readonly stepNumber: number;
}

/** The stage's own diagram, drawn up to the current step in the shared ink. */
export function AssemblyDiagramSvg({ variant = "spice-tray", stepNumber }: AssemblyDiagramSvgProps) {
  const stageDiagram = createElement(ASSEMBLY_DIAGRAMS[variant], { stepNumber });
  return (
    <div className={assembly.diagramFrame()}>
      <svg viewBox="0 0 120 84" className="w-full h-full" fill="none" stroke="var(--ink-primary)" strokeWidth="1.8">
        {stageDiagram}
      </svg>
    </div>
  );
}
