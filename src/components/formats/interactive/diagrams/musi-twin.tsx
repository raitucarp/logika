import React from "react";
import { map, range, take, times } from "lodash-es";
import { CARGO, ZERO_POSTS } from "@/components/assembly3d/sculpt-musi-example";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { SURFACE, DECK, RAFTS, CRATES, Text, River, Kedai, Raft } from "./musi-twin-parts";

interface ZeroPost {
  depth: number;
  text: string;
}

type StepPartComponent = () => React.JSX.Element;

const CARGO_SHAPES = {
  crate: { width: 3, height: 3, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.3" },
  cargoFloat: { y: SURFACE - 2, width: 2.6, height: 3.4, rx: 0.6, fill: INK.gold, stroke: NO_OUTLINE },
} as const;

const renderCargoe = (x: number) => {
  const renderCrate = (index: number) => {
    const crate = { x: x + CRATES[index % 3].deltaX, y: DECK - 3 - CRATES[index % 3].up };
    return <rect key={index} {...crate} {...CARGO_SHAPES.crate} />;
  };
  const crates = times(CARGO.crates, renderCrate);
  const renderFloat = (index: number) => {
    const cargoFloatKey = `f${index}`;
    const cargoFloatX = x - 16 - index * 3;
    return <rect key={cargoFloatKey} x={cargoFloatX} {...CARGO_SHAPES.cargoFloat} />;
  };
  const floats = times(CARGO.floats, renderFloat);
  return (
    <g key={x}>
      {crates}
      {floats}
    </g>
  );
};

/** Step 4 · three crates and one float on each raft. */
function Cargo() {
  const cargoes = map([RAFTS.ulu, RAFTS.ilir], renderCargoe);
  return <>{cargoes}</>;
}

const GAUGE = {
  tick: { stroke: INK.soft, strokeWidth: "0.4" },
  post: { stroke: INK.soft, strokeWidth: "1.2" },
  rope: {
    d: `M${RAFTS.ulu - 14} ${DECK - 0.8} H${RAFTS.ilir + 14}`,
    stroke: INK.gold,
    strokeWidth: "0.8",
    strokeDasharray: "2 1.4",
  },
  heightLabel: { y: DECK - 13.5, content: String(CARGO.crates - CARGO.floats), color: INK.gold },
} as const;

/** Step 5 · the gauge post between the rafts, a mark per unit, and the gold rope across both decks. */
function Gauge() {
  const x = (RAFTS.ulu + RAFTS.ilir) / 2;
  const renderGaugeTick = (index: number) => {
    const tickPath = `M${x - 1.5} ${SURFACE - index * 2} H${x + 1.5}`;
    return <path key={index} d={tickPath} {...GAUGE.tick} />;
  };
  const gaugeTicks = map(range(-1, 4), renderGaugeTick);
  const postPath = `M${x} ${SURFACE + 6} V${DECK - 12}`;
  return (
    <>
      <path d={postPath} {...GAUGE.post} />
      {gaugeTicks}
      <path {...GAUGE.rope} />
      <Text x={x} {...GAUGE.heightLabel} />
    </>
  );
}

const POSTS = {
  notch: { stroke: INK.gold, strokeWidth: "0.9" },
  post: { stroke: INK.soft, strokeWidth: "1.6" },
  nameTag: { size: 3.6 },
} as const;

const renderZeroPost = (zeroPost: ZeroPost, index: number) => {
  const x = 100 + index * 8;
  const top = 74 - zeroPost.depth * 2.2 - 6;
  const renderDepthNotch = (index: number) => {
    const notchPath = `M${x - 1.4} ${79 - index * 2.2} H${x + 1.4}`;
    return <path key={index} d={notchPath} {...POSTS.notch} />;
  };
  const depthNotches = times(zeroPost.depth, renderDepthNotch);
  const postPath = `M${x} 82 V${top}`;
  const nameTagY = top - 1.5;
  return (
    <g key={zeroPost.text}>
      <path d={postPath} {...POSTS.post} />
      {depthNotches}
      <Text x={x} y={nameTagY} content={zeroPost.text} {...POSTS.nameTag} />
    </g>
  );
};

/** Step 6 · three mooring posts for 0, 0ℤ, 0ℚ, with one band for each brace. */
function Posts() {
  const zeroPosts = map(ZERO_POSTS, renderZeroPost);
  return <>{zeroPosts}</>;
}

const ULU_RAFT_PLACE = { x: RAFTS.ulu, who: "ulu" } as const;

const UluRaft = () => <Raft {...ULU_RAFT_PLACE} />;

const ILIR_RAFT_PLACE = { x: RAFTS.ilir, who: "ilir" } as const;

const IlirRaft = () => <Raft {...ILIR_RAFT_PLACE} />;

/** What each step adds to the river, in order. */
const STEP_PARTS = [Kedai, UluRaft, IlirRaft, Cargo, Gauge, Posts];

const renderShownPart = (StepPart: StepPartComponent, partIndex: number) => <StepPart key={partIndex} />;

export function MusiTwinDiagram({ stepNumber }: DiagramStepProps) {
  const shownParts = map(take(STEP_PARTS, stepNumber), renderShownPart);
  return (
    <>
      <River />
      {shownParts}
    </>
  );
}
