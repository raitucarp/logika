import React from "react";
import { treeEdges as s } from "./TreeEdges.styles";

export type Emphasis = "active" | "quiet" | "faint" | "normal";
export type Charge = "lit" | "traced" | "dark";

interface EdgeLook {
  d: string;
  strength: "wajib" | "saran";
  charge: Charge;
  emphasis: Emphasis;
  flow: boolean;
}

/** Lit edges, and those touching the active chapter, glow beneath their line. */
function EdgeGlow({ d, charge, emphasis }: Pick<EdgeLook, "d" | "charge" | "emphasis">) {
  const isGlowing = charge === "lit" || emphasis === "active";
  if (!isGlowing) return null;
  return <path d={d} className={s.glow({ charge, emphasis })} />;
}

/** One dash cycle of the sparks, over and over. */
const SPARK_RUN = {
  attributeName: "stroke-dashoffset",
  from: "48",
  to: "0",
  dur: "1.6s",
  repeatCount: "indefinite",
} as const;

/** Sparks run along a lit edge, unless the reader asks for less motion. */
function EdgeSparks({ d, charge, flow: isFlowing }: Pick<EdgeLook, "d" | "charge" | "flow">) {
  if (!isFlowing || charge !== "lit") return null;
  return (
    <path d={d} className={s.spark()}>
      <animate {...SPARK_RUN} />
    </path>
  );
}

/** One path drawn as a socket, a coloured line, and (when lit) a glow with sparks running along it. */
export const EdgePath = ({ d, strength, charge, emphasis, flow }: EdgeLook) => (
  <g className={s.group({ emphasis })}>
    <path d={d} className={s.socket({ strength })} />
    <EdgeGlow d={d} charge={charge} emphasis={emphasis} />
    <path d={d} className={s.line({ strength, charge, emphasis })} />
    <EdgeSparks d={d} charge={charge} flow={flow} />
  </g>
);
