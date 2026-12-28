"use client";

import React from "react";
import { useReducedMotion } from "motion/react";
import { range, map } from "lodash-es";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import { CENTRE } from "./geometry";
import { HUB_RADIUS } from "./emblem-seats";
import type { CurriculumModel } from "./useCurriculumModel";
import { treeHub as treeHubStyles } from "./TreeHub.styles";

const { tree } = skilltreeCopy;
const BOX = HUB_RADIUS * 2 + 60;
const MID = BOX / 2;
/** Every fourth tick is long. */
const LONG_TICK_EVERY = 4;
const LONG_TICK = 14;
const SHORT_TICK = 7;
const HUB_STYLE = { left: CENTRE.x - MID, top: CENTRE.y - MID, width: BOX, height: BOX };
const FRAME_STYLE = { inset: MID - HUB_RADIUS + 10 };

const HUB_IMAGE = "/images/badges/begawan-openlogic.webp";

/** The plain rim, then two rings of ticks: a fine one turning clockwise, a coarse one turning back. */
const RIM = { cx: MID, cy: MID, r: MID - 4 } as const;
const OUTER_RING = { radius: MID - 10, ticks: 72 } as const;
const INNER_RING = { radius: HUB_RADIUS + 4, ticks: 36, reverse: true } as const;
const TURN = { attributeName: "transform", type: "rotate", repeatCount: "indefinite" } as const;

const roundTenth = (value: number) => Math.round(value * 10) / 10;
/** A point at this distance from the hub's middle, in this direction (radians), to a tenth of a pixel. */
const pointAt = (angle: number, distance: number) => ({
  x: roundTenth(MID + Math.cos(angle) * distance),
  y: roundTenth(MID + Math.sin(angle) * distance),
});

interface RuneRingProps {
  readonly radius: number;
  readonly ticks: number;
  readonly turn: boolean;
  readonly reverse?: boolean;
}

type RingSpinProps = Pick<RuneRingProps, "turn" | "reverse">;

/** The slow turn of a ring, clockwise or back, left out for readers who ask for less motion. */
function RingSpin({ turn: isTurning, reverse: isReversed = false }: RingSpinProps) {
  if (!isTurning) return null;
  const from = `${isReversed ? 360 : 0} ${MID} ${MID}`;
  const to = `${isReversed ? 0 : 360} ${MID} ${MID}`;
  const duration = isReversed ? "160s" : "120s";
  return <animateTransform {...TURN} from={from} to={to} dur={duration} />;
}

/** A ring of rune ticks that turns slowly around the gate. */
const RuneRing = ({ radius, ticks, turn, reverse }: RuneRingProps) => {
  const renderTickIndex = (tickIndex: number) => {
    const angle = (tickIndex / ticks) * 2 * Math.PI;
    const isLong = tickIndex % LONG_TICK_EVERY === 0;
    const outer = pointAt(angle, radius);
    const inner = pointAt(angle, radius - (isLong ? LONG_TICK : SHORT_TICK));
    return (
      <line
        key={tickIndex}
        x1={outer.x}
        y1={outer.y}
        x2={inner.x}
        y2={inner.y}
        className={treeHubStyles.tick({ long: isLong })}
      />
    );
  };
  const tickLines = map(range(ticks), renderTickIndex);
  return (
    <g>
      {tickLines}
      <RingSpin turn={turn} reverse={reverse} />
    </g>
  );
};

interface TreeHubProps {
  readonly model: CurriculumModel;
}

/** How many chapters are understood, mastered and ready to start, under the gate's name. */
function HubPlaque({ counts }: Pick<CurriculumModel, "counts">) {
  const { dipahami = 0, dikuasai = 0, siap = 0 } = counts;
  const understood = dipahami + dikuasai;
  return (
    <div className={treeHubStyles.plaque()}>
      <span className={treeHubStyles.title()}>{tree.hubTitle}</span>
      <span className={treeHubStyles.statistic()}>
        <b className={treeHubStyles.figure()}>{understood}</b>/{CURRICULUM_NODES.length} {tree.hubUnderstood}
        {" · "}
        <b className={treeHubStyles.figure()}>{dikuasai}</b> {tree.hubMastered}
        {" · "}
        <b className={treeHubStyles.figure()}>{siap}</b> {tree.hubReady}
      </span>
    </div>
  );
}

type HubBoxProps = React.PropsWithChildren;

const HubBox = ({ children }: HubBoxProps) => (
  <div className={treeHubStyles.root()} style={HUB_STYLE} aria-hidden={IS_HIDDEN_FROM_READERS}>
    <div className={treeHubStyles.aura()} />
    {children}
  </div>
);

interface RuneDialProps {
  readonly turn: boolean;
}

/** The rim and the two rings of runes that turn as the learner masters more. */
const RuneDial = ({ turn }: RuneDialProps) => (
  <svg width={BOX} height={BOX} className={treeHubStyles.svg()}>
    <circle {...RIM} className={treeHubStyles.outer()} />
    <RuneRing {...OUTER_RING} turn={turn} />
    <RuneRing {...INNER_RING} turn={turn} />
  </svg>
);

const HubPicture = () => (
  <div className={treeHubStyles.frame()} style={FRAME_STYLE}>
    <img src={HUB_IMAGE} alt={tree.hubImageAlt} title={tree.hubImageAlt} className={treeHubStyles.image()} />
  </div>
);

/** The gate at the centre of the tree, where every first chapter starts, with the learner's tally. */
export function TreeHub({ model: { counts } }: TreeHubProps) {
  const turn = !useReducedMotion();
  return (
    <HubBox>
      <RuneDial turn={turn} />
      <HubPicture />
      <HubPlaque counts={counts} />
    </HubBox>
  );
}
