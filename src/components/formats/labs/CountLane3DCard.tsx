"use client";

import React, { useMemo } from "react";
import { PiFootprintsBold, PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { filter, join, map, range } from "lodash-es";
import type { CountLaneConfiguration, CountNames, CountListPreset } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CountLane3D } from "./CountLane3D";
import { fill } from "./inverse-math-text";
import { groupTex } from "./count-math";
import { useCountLane } from "./use-count-lane";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";
import { CountLaneListEditor } from "./CountLaneListEditor";

const COUNT_LANE_3D_CARD = {
  goldStep: { className: count.step({ tone: "gold" }) },
  okVerdict: { className: count.verdict({ ok: true }) },
} as const;

interface CountLane3DCardProps {
  readonly configuration: CountLaneConfiguration;
  readonly names: CountNames;
}

/**
 * Lab 3 · the kampung lane in 3D: ribbons run from each house to the houses on its list, a lantern glows on
 * each house on its own list, and Bang Jali carries the list nobody holds from door to door. At door x the
 * riddle shows it cannot be the list of house x: x is on exactly one of the two lists.
 */
export function CountLane3DCard({ configuration, names }: CountLane3DCardProps) {
  const lane = useCountLane(configuration, names);
  const { state, count: otherCount, shorts, bar } = lane;
  const tags = useMemo(() => {
    const fillShort = (x: string) => fill(configuration.jaliTag, { x });
    return map(shorts, fillShort);
  }, [shorts, configuration.jaliTag]);
  const listTex = (x: number) => groupTex(shorts, state.grid[x]);
  const plain = (x: number) => {
    const isListedHouse = (_: string, y: number) => state.grid[x][y];
    return `{${join(filter(shorts, isListedHouse), ", ")}}`;
  };
  const tag =
    state.picked === null
      ? null
      : fill(configuration.pickedTag, { x: shorts[state.picked], list: plain(state.picked) });
  const isDone = state.visited >= otherCount;
  const renderPresetButton = ({ id, label }: CountListPreset) => {
    const choosePreset = () => lane.choose(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={choosePreset}
        className={lab.toggle({ active: state.presetId === id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const idleLine =
    state.visited === 0 ? (
      <RichLine
        className={COUNT_LANE_3D_CARD.goldStep.className}
        text={fill(configuration.idleLine, { bar: groupTex(shorts, bar) })}
      />
    ) : null;
  const renderKnockItem = (x: number) => {
    const knockClassName = count.step({ tone: bar[x] ? "warn" : "plain" });
    const knockText = fill(bar[x] ? configuration.outsiderKnock : configuration.memberKnock, {
      x: shorts[x],
      list: listTex(x),
    });
    return (
      <li key={x} className={knockClassName}>
        <RichMathText text={knockText} />
      </li>
    );
  };
  const knockItems = map(range(state.visited), renderKnockItem);
  const doneLine = isDone ? (
    <RichLine
      className={COUNT_LANE_3D_CARD.okVerdict.className}
      text={fill(configuration.doneLine, { bar: groupTex(shorts, bar) })}
    />
  ) : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={count.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <div className={count.row()}>
        <LabAction
          icon={PiFootprintsBold}
          label={configuration.walkNextLabel}
          onClick={lane.walkNext}
          disabled={isDone}
          className={lab.toggle({ active: !isDone })}
        />
        <LabAction icon={PiPlayBold} label={configuration.walkAllLabel} onClick={lane.walkAll} disabled={isDone} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={lane.reset} />
      </div>

      <CountLane3D
        marks={shorts}
        tags={tags}
        view={lane.view}
        hint={configuration.stageHint}
        tag={tag}
        onPick={lane.pick}
      />

      <div className={count.layout()}>
        <div className={count.panel()}>
          <CountLaneListEditor configuration={configuration} names={names} lane={lane} />
        </div>
        <div className={count.panel()}>
          {idleLine}
          <ul className={count.steps()}>{knockItems}</ul>
          {doneLine}
        </div>
      </div>
    </LabCard>
  );
}
