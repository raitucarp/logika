"use client";

import React from "react";
import { map } from "lodash-es";
import { BUTTON_TYPE, GROUP_ROLE } from "@/components/ui/attributes";
import { Span } from "@/components/ui/Blocks";
import * as Drawing from "@/components/ui/Drawing";
import sampleCopy from "@/data/copy/skilltree-sample.json";
import { switchLooks } from "./sample.styles";
import { ZOOM_LEVELS, type SampleTree, type ZoomLevel } from "./useSampleTree";

const { zoom, progress, aria } = sampleCopy;
const PROGRESS_CHOICES: readonly boolean[] = [true, false];

interface OptionProps {
  readonly label: string;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

/** One choice of a switch, pressed while it is the current one. */
function SwitchOption({ label, isChosen, onChoose }: OptionProps) {
  return (
    <button
      type={BUTTON_TYPE}
      aria-pressed={isChosen}
      className={switchLooks.option({ chosen: isChosen })}
      onClick={onChoose}
    >
      {label}
    </button>
  );
}

type GroupProps = React.PropsWithChildren<{
  readonly heading: string;
  readonly label: string;
}>;

/** A row of choices with a small heading in front. */
const SwitchGroup = ({ heading, label, children }: GroupProps) => (
  <Drawing.Panel role={GROUP_ROLE} aria-label={label} className={switchLooks.group()}>
    <Span className={switchLooks.label()}>{heading}</Span>
    {children}
  </Drawing.Panel>
);

interface SampleSwitchesProps {
  readonly tree: SampleTree;
}

/** The zoom level (far, middle, near) and whether the made-up progress or the reader's own is shown. */
export function SampleSwitches({ tree }: SampleSwitchesProps) {
  const { level, chooseLevel, isSampleProgress, chooseProgress } = tree;
  const renderLevel = (option: ZoomLevel) => {
    const choose = () => chooseLevel(option);
    return <SwitchOption key={option} label={zoom[option]} isChosen={option === level} onChoose={choose} />;
  };
  const renderProgress = (isSample: boolean) => {
    const choose = () => chooseProgress(isSample);
    const label = isSample ? progress.sample : progress.mine;
    return <SwitchOption key={label} label={label} isChosen={isSample === isSampleProgress} onChoose={choose} />;
  };
  const levelOptions = map(ZOOM_LEVELS, renderLevel);
  const progressOptions = map(PROGRESS_CHOICES, renderProgress);
  return (
    <Drawing.Panel className={switchLooks.bar()}>
      <SwitchGroup heading={zoom.label} label={aria.zoomGroup}>
        {levelOptions}
      </SwitchGroup>
      <SwitchGroup heading={progress.label} label={aria.progressGroup}>
        {progressOptions}
      </SwitchGroup>
    </Drawing.Panel>
  );
}
