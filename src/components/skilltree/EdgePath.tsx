import React from "react";
import { treeEdges as treeEdgesStyles } from "./TreeEdges.styles";

export type Emphasis = "active" | "quiet" | "faint" | "normal";
export type Charge = "lit" | "traced" | "dark";

interface EdgeLook {
  pathData: string;
  strength: "wajib" | "saran";
  charge: Charge;
  emphasis: Emphasis;
  flow: boolean;
}

type EdgeGlowProps = Pick<EdgeLook, "pathData" | "charge" | "emphasis">;

/** Lit edges, and those touching the active chapter, glow beneath their line. */
function EdgeGlow({ pathData, charge, emphasis }: EdgeGlowProps) {
  const isGlowing = charge === "lit" || emphasis === "active";
  if (!isGlowing) return null;
  return <path d={pathData} className={treeEdgesStyles.glow({ charge, emphasis })} />;
}

/** One dash cycle of the sparks, over and over. */
const SPARK_RUN = {
  attributeName: "stroke-dashoffset",
  from: "48",
  to: "0",
  dur: "1.6s",
  repeatCount: "indefinite",
} as const;

type EdgeSparksProps = Pick<EdgeLook, "pathData" | "emphasis" | "flow">;

/** Sparks run only along the edges of the chapter in focus, unless the reader asks for less motion. */
function EdgeSparks({ pathData, emphasis, flow: isFlowing }: EdgeSparksProps) {
  if (!isFlowing || emphasis !== "active") return null;
  return (
    <path d={pathData} className={treeEdgesStyles.spark()}>
      <animate {...SPARK_RUN} />
    </path>
  );
}

type EdgeGroupProps = React.PropsWithChildren<Pick<EdgeLook, "emphasis">>;

const EdgeGroup = ({ emphasis, children }: EdgeGroupProps) => (
  <g className={treeEdgesStyles.group({ emphasis })}>{children}</g>
);

type EdgeSocketProps = Pick<EdgeLook, "pathData" | "strength">;

/** The dark groove the line sits in. */
const EdgeSocket = ({ pathData, strength }: EdgeSocketProps) => (
  <path d={pathData} className={treeEdgesStyles.socket({ strength })} />
);

type EdgeLineProps = Pick<EdgeLook, "pathData" | "strength" | "charge" | "emphasis">;

const EdgeLine = ({ pathData, strength, charge, emphasis }: EdgeLineProps) => (
  <path d={pathData} className={treeEdgesStyles.line({ strength, charge, emphasis })} />
);

/** One path drawn as a socket, a coloured line, and (when lit) a glow with sparks running along it. */
export const EdgePath = ({ pathData, strength, charge, emphasis, flow }: EdgeLook) => (
  <EdgeGroup emphasis={emphasis}>
    <EdgeSocket pathData={pathData} strength={strength} />
    <EdgeGlow pathData={pathData} charge={charge} emphasis={emphasis} />
    <EdgeLine pathData={pathData} strength={strength} charge={charge} emphasis={emphasis} />
    <EdgeSparks pathData={pathData} emphasis={emphasis} flow={flow} />
  </EdgeGroup>
);
