"use client";

import React, { useMemo } from "react";
import { Footprints, Play, RotateCcw } from "lucide-react";
import { filter, join, map, range } from "lodash-es";
import type { CntLaneConfig, CntNames } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CntLane3D } from "./CntLane3D";
import { fill } from "./inv-math";
import { groupTex } from "./cnt-math";
import { useCntLane } from "./use-cnt-lane";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

const CNT_LANE3_D_CARD = {
  plainStep: { className: cnt.step({ tone: "plain" }) },
  goldStep: { className: cnt.step({ tone: "gold" }) },
  okVerdict: { className: cnt.verdict({ ok: true }) },
} as const;

/**
 * Lab 3 · the kampung lane in 3D: ribbons run from each house to the houses on its list, a lantern glows on
 * each house on its own list, and Bang Jali carries the list nobody holds from door to door. At door x the
 * riddle shows it cannot be the list of house x: x is on exactly one of the two lists.
 */
export function CntLane3DCard({ config, names }: { readonly config: CntLaneConfig; readonly names: CntNames }) {
  const lane = useCntLane(config, names);
  const { state, n, shorts, bar } = lane;
  const tags = useMemo(() => map(shorts, (x) => fill(config.jaliTag, { x })), [shorts, config.jaliTag]);
  const listTex = (x: number) => groupTex(shorts, state.grid[x]);
  const plain = (x: number) =>
    `{${join(
      filter(shorts, (_, y) => state.grid[x][y]),
      ", ",
    )}}`;
  const tag = state.picked === null ? null : fill(config.pickedTag, { x: shorts[state.picked], list: plain(state.picked) });
  const isDone = state.visited >= n;

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => lane.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: state.presetId === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const memberButtons = map(range(n), (y) => {
    const toggleMember = () => lane.toggle(y);
    const memberButton = {
      "aria-pressed": state.grid[state.picked ?? 0][y],
      className: lab.memberToggle({ active: state.grid[state.picked ?? 0][y], fill: "secondary", shape: "mono" }),
    } as const;
    return (
      <button key={y} type={BUTTON_TYPE} {...memberButton} onClick={toggleMember}>
        {shorts[y]}
      </button>
    );
  });
  const listEditor =
    state.picked === null ? (
      <RichLine className={cnt.note()} text={config.pickHint} />
    ) : (
      <div className={cnt.panel()}>
        <RichLine className={lab.label()} text={fill(config.editLabel, { x: shorts[state.picked] })} />
        <div className={cnt.row()}>{memberButtons}</div>
        <RichLine
          className={CNT_LANE3_D_CARD.plainStep.className}
          text={fill(names.listLine, { x: shorts[state.picked], list: listTex(state.picked) })}
        />
      </div>
    );
  const idleLine =
    state.visited === 0 ? (
      <RichLine className={CNT_LANE3_D_CARD.goldStep.className} text={fill(config.idleLine, { bar: groupTex(shorts, bar) })} />
    ) : null;
  const knockItems = map(range(state.visited), (x) => {
    const knockClassName = cnt.step({ tone: bar[x] ? "warn" : "plain" });
    const knockText = fill(bar[x] ? config.outsiderKnock : config.memberKnock, { x: shorts[x], list: listTex(x) });
    return (
      <li key={x} className={knockClassName}>
        <RichMathText text={knockText} />
      </li>
    );
  });
  const doneLine = isDone ? (
    <RichLine className={CNT_LANE3_D_CARD.okVerdict.className} text={fill(config.doneLine, { bar: groupTex(shorts, bar) })} />
  ) : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={cnt.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <div className={cnt.row()}>
        <LabAction
          icon={Footprints}
          label={config.walkNextLabel}
          onClick={lane.walkNext}
          disabled={isDone}
          className={lab.toggle({ active: !isDone })}
        />
        <LabAction icon={Play} label={config.walkAllLabel} onClick={lane.walkAll} disabled={isDone} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={lane.reset} />
      </div>

      <CntLane3D marks={shorts} tags={tags} view={lane.view} hint={config.stageHint} tag={tag} onPick={lane.pick} />

      <div className={cnt.layout()}>
        <div className={cnt.panel()}>{listEditor}</div>
        <div className={cnt.panel()}>
          {idleLine}
          <ul className={cnt.steps()}>{knockItems}</ul>
          {doneLine}
        </div>
      </div>
    </LabCard>
  );
}
