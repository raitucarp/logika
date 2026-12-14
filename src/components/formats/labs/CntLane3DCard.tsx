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
export function CntLane3DCard({ config, names }: { config: CntLaneConfig; names: CntNames }) {
  const lane = useCntLane(config, names);
  const { state, n, shorts, bar } = lane;
  const tags = useMemo(() => map(shorts, (x) => fill(config.jaliTag, { x })), [shorts, config.jaliTag]);
  const listTex = (x: number) => groupTex(shorts, state.grid[x]);
  const plain = (x: number) => `{${join(filter(shorts, (_, y) => state.grid[x][y]), ", ")}}`;
  const tag = state.picked === null ? null : fill(config.pickedTag, { x: shorts[state.picked], list: plain(state.picked) });
  const done = state.visited >= n;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={cnt.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => lane.choose(p.id)} className={lab.toggle({ active: state.presetId === p.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      <div className={cnt.row()}>
        <button type="button" onClick={lane.walkNext} disabled={done} className={lab.toggle({ active: !done })}>
          <Footprints className="mr-1 inline h-3.5 w-3.5" />{config.walkNextLabel}
        </button>
        <button type="button" onClick={lane.walkAll} disabled={done} className={lab.toggle({ outlined: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.walkAllLabel}
        </button>
        <button type="button" onClick={lane.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <CntLane3D marks={shorts} tags={tags} view={lane.view} hint={config.stageHint} tag={tag} onPick={lane.pick} />

      <div className={cnt.layout()}>
        <div className={cnt.panel()}>
          {state.picked === null ? (
            <p className={cnt.note()}><RichMathText text={config.pickHint} /></p>
          ) : (
            <div className={cnt.panel()}>
              <p className={lab.label()}><RichMathText text={fill(config.editLabel, { x: shorts[state.picked] })} /></p>
              <div className={cnt.row()}>
                {map(range(n), (y) => (
                  <button key={y} type="button" aria-pressed={state.grid[state.picked ?? 0][y]} onClick={() => lane.toggle(y)} className={lab.memberToggle({ active: state.grid[state.picked ?? 0][y], fill: "secondary", shape: "mono" })}>
                    {shorts[y]}
                  </button>
                ))}
              </div>
              <p className={cnt.step({ tone: "plain" })}><RichMathText text={fill(names.listLine, { x: shorts[state.picked], list: listTex(state.picked) })} /></p>
            </div>
          )}
        </div>
        <div className={cnt.panel()}>
          {state.visited === 0 && <p className={cnt.step({ tone: "gold" })}><RichMathText text={fill(config.idleLine, { bar: groupTex(shorts, bar) })} /></p>}
          <ul className={cnt.steps()}>
            {map(range(state.visited), (x) => (
              <li key={x} className={cnt.step({ tone: bar[x] ? "warn" : "plain" })}>
                <RichMathText text={fill(bar[x] ? config.outsiderKnock : config.memberKnock, { x: shorts[x], list: listTex(x) })} />
              </li>
            ))}
          </ul>
          {done && <p className={cnt.verdict({ ok: true })}><RichMathText text={fill(config.doneLine, { bar: groupTex(shorts, bar) })} /></p>}
        </div>
      </div>
    </section>
  );
}
