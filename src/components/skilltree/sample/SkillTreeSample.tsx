"use client";

import React from "react";
import { mapValues, replace } from "lodash-es";
import { motion, useReducedMotion } from "motion/react";
import { match } from "ts-pattern";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { Paragraph } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import { FarView } from "./FarView";
import { FrameRoomContext, needsColumn, useFrameRoom } from "./field-fit";
import { InkLegend } from "./InkLegend";
import { MiddleView } from "./MiddleView";
import { NearView } from "./NearView";
import { PAPER_FIBRES } from "./paper-fibres";
import { SampleCaption } from "./SampleCaption";
import { SampleSwitches } from "./SampleSwitches";
import type { NearLayout, SampleLayout } from "./sample-layout-types";
import { sampleLooks } from "./sample.styles";
import { useSampleTree, type SampleTree, type ZoomDirection } from "./useSampleTree";

const { levelNote } = sampleCopy;
const PART_SLOT = "{part}";
const SETTLED = { opacity: 1, scale: 1 } as const;
const STILL = { duration: 0 } as const;
const ZOOMING = { duration: 0.45, ease: [0.22, 1, 0.36, 1] } as const;
/** Going closer, the new view grows from a little smaller; going farther, it shrinks from a little larger. */
const ARRIVAL: Readonly<Record<ZoomDirection, { readonly opacity: number; readonly scale: number }>> = {
  closer: { opacity: 0, scale: 0.86 },
  farther: { opacity: 0, scale: 1.12 },
};

type PaperProps = React.PropsWithChildren;

/** The sheet of daluang everything is drawn on, with its grain laid over the top. */
const PaperFrame = ({ children }: PaperProps) => (
  <Drawing.Panel className={sampleLooks.frame()}>
    {children}
    <Drawing.Panel className={sampleLooks.fibres()} style={PAPER_FIBRES} aria-hidden={IS_HIDDEN_FROM_READERS} />
  </Drawing.Panel>
);

interface ViewProps {
  readonly tree: SampleTree;
  readonly layout: SampleLayout;
}

/** The drawing for the current zoom level. */
function CurrentView({ tree, layout }: ViewProps) {
  const drawFar = () => <FarView tree={tree} layout={layout.far} />;
  const drawMiddle = () => <MiddleView tree={tree} layout={layout.middle} />;
  const drawNear = () => <NearView tree={tree} layout={tree.nearLayout} />;
  return match(tree.level).with("far", drawFar).with("middle", drawMiddle).with("near", drawNear).exhaustive();
}

type StageProps = React.PropsWithChildren<{
  readonly stageKey: string;
  readonly direction: ZoomDirection;
}>;

/** Each new level grows or shrinks into place, as if the camera moved; still for readers who ask for less motion. */
function ZoomStage({ stageKey, direction, children }: StageProps) {
  const isReducedMotion = useReducedMotion() ?? false;
  const initial = isReducedMotion ? SETTLED : ARRIVAL[direction];
  const transition = isReducedMotion ? STILL : ZOOMING;
  return (
    <motion.div
      key={stageKey}
      className={sampleLooks.stage()}
      initial={initial}
      animate={SETTLED}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}

interface SkillTreeSampleProps {
  readonly layout: SampleLayout;
}

/** The redesigned skill tree for one part, at three zoom levels, drawn in ink on daluang. */
export function SkillTreeSample({ layout }: SkillTreeSampleProps) {
  const { frameRef, room } = useFrameRoom();
  const { far, middle, near, narrow } = layout;
  const pickNear = (wide: NearLayout, chapterId: string) =>
    needsColumn(wide.size, room) ? narrow.near[chapterId] : wide;
  const shown: SampleLayout = {
    ...layout,
    far: needsColumn(far.size, room) ? narrow.far : far,
    middle: needsColumn(middle.size, room) ? narrow.middle : middle,
    near: mapValues(near, pickNear),
  };
  const tree = useSampleTree(shown);
  const { level, direction, nearLayout } = tree;
  const note = replace(levelNote[level], PART_SLOT, layout.partTitle);
  const columnByLevel = { far: shown.far.isColumn, middle: shown.middle.isColumn, near: nearLayout.isColumn };
  const shape = columnByLevel[level] ? "column" : "wide";
  const stageKey = level === "near" ? `${shape}-${level}-${nearLayout.chapterId}` : `${shape}-${level}`;
  return (
    <Drawing.Panel className={sampleLooks.root()}>
      <SampleSwitches tree={tree} />
      <PaperFrame>
        <Paragraph className={sampleLooks.levelNote()}>{note}</Paragraph>
        <Drawing.Panel ref={frameRef} className={sampleLooks.scroller()}>
          <FrameRoomContext value={room}>
            <ZoomStage stageKey={stageKey} direction={direction}>
              <CurrentView tree={tree} layout={shown} />
            </ZoomStage>
          </FrameRoomContext>
        </Drawing.Panel>
        <SampleCaption tree={tree} layout={layout} />
        <InkLegend />
      </PaperFrame>
    </Drawing.Panel>
  );
}
