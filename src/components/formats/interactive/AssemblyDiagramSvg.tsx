import { createElement } from "react";
import type { AssemblyStageVariant } from "@/data/topic-schema";
import { ASSEMBLY_DIAGRAMS } from "./diagrams";
import { INK } from "./diagrams/inks";
import { assembly } from "./AssemblyFormat.styles";

/** Every diagram is drawn on the same sheet, in the theme's ink unless a shape says otherwise. */
const SHEET = {
  viewBox: "0 0 120 84",
  className: "w-full h-full",
  fill: "none",
  stroke: INK.strong,
  strokeWidth: "1.8",
} as const;

interface AssemblyDiagramSvgProps {
  readonly variant?: AssemblyStageVariant;
  readonly stepNumber: number;
}

/** The stage's own diagram, drawn up to the current step in the shared ink. */
export function AssemblyDiagramSvg({ variant = "spice-tray", stepNumber }: AssemblyDiagramSvgProps) {
  const stageDiagram = createElement(ASSEMBLY_DIAGRAMS[variant], { stepNumber });
  return (
    <div className={assembly.diagramFrame()}>
      <svg {...SHEET}>{stageDiagram}</svg>
    </div>
  );
}
