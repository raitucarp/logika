"use client";

import React, { useMemo } from "react";
import { Footprints, Play, RotateCcw } from "lucide-react";
import { filter, join, map, range } from "lodash-es";
import type { CntLaneConfig, CntNames } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CntLane3D } from "./CntLane3D";
import { fill } from "./inv-math";
import { groupTex } from "./cnt-math";
import { useCntLane } from "./use-cnt-lane";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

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
  const plain = (x: number) => `{${join(filter(shorts, (_, y) => state.grid[x][y]), ", ")}}`;
  const tag = state.picked === null ? null : fill(config.pickedTag, { x: shorts[state.picked], list: plain(state.picked) });
  const isDone = state.visited >= n;

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => lane.choose(id);
    return (
      <button key={id} type="button" onClick={choosePreset} className={lab.toggle({ active: state.presetId === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const memberButtons = map(range(n), (y) => {
    const toggleMember = () => lane.toggle(y);
    return (
      <button key={y} type="button" aria-pressed={state.grid[state.picked ?? 0][y]} onClick={toggleMember} className={lab.memberToggle({ active: state.grid[state.picked ?? 0][y], fill: "secondary", shape: "mono" })}>
        {shorts[y]}
      </button>
    );
  });
  const listEditor = state.picked === null ? (
    <p className={cnt.note()}><RichMathText text={config.pickHint} /></p>
  ) : (
    <div className={cnt.panel()}>
      <p className={lab.label()}><RichMathText text={fill(config.editLabel, { x: shorts[state.picked] })} /></p>
      <div className={cnt.row()}>
        {memberButtons}
      </div>
      <p className={cnt.step({ tone: "plain" })}><RichMathText text={fill(names.listLine, { x: shorts[state.picked], list: listTex(state.picked) })} /></p>
    </div>
  );
  const idleLine = state.visited === 0 ? <p className={cnt.step({ tone: "gold" })}><RichMathText text={fill(config.idleLine, { bar: groupTex(shorts, bar) })} /></p> : null;
  const knockItems = map(range(state.visited), (x) => {
    const knockClassName = cnt.step({ tone: bar[x] ? "warn" : "plain" });
    const knockText = fill(bar[x] ? config.outsiderKnock : config.memberKnock, { x: shorts[x], list: listTex(x) });
    return (
      <li key={x} className={knockClassName}>
        <RichMathText text={knockText} />
      </li>
    );
  });
  const doneLine = isDone ? <p className={cnt.verdict({ ok: true })}><RichMathText text={fill(config.doneLine, { bar: groupTex(shorts, bar) })} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={cnt.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
      </div>
      <div className={cnt.row()}>
        <button type="button" onClick={lane.walkNext} disabled={isDone} className={lab.toggle({ active: !isDone })}>
          <Footprints className="mr-1 inline h-3.5 w-3.5" />{config.walkNextLabel}
        </button>
        <button type="button" onClick={lane.walkAll} disabled={isDone} className={lab.toggle({ outlined: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.walkAllLabel}
        </button>
        <button type="button" onClick={lane.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <CntLane3D marks={shorts} tags={tags} view={lane.view} hint={config.stageHint} tag={tag} onPick={lane.pick} />

      <div className={cnt.layout()}>
        <div className={cnt.panel()}>
          {listEditor}
        </div>
        <div className={cnt.panel()}>
          {idleLine}
          <ul className={cnt.steps()}>
            {knockItems}
          </ul>
          {doneLine}
        </div>
      </div>
    </section>
  );
}
