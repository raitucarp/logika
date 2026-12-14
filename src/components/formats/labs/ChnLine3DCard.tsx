"use client";

import React, { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { find, map } from "lodash-es";
import type { ChnLineConfig } from "@/data/schema/chains-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ChnLine3D } from "./ChnLine3D";
import { ChnLineTables } from "./ChnLineTables";
import { fill, nameOf } from "./fnk-kind-math";
import { compositeTex, goalCount, runLine, stateTex, swapIds } from "./chn-line-math";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

/** Lab 3 · the sago line in 3D: put the stations in an order, run the pith through, and see what the composite makes. */
export function ChnLine3DCard({ config }: { config: ChnLineConfig }) {
  const [order, setOrder] = useState(config.startOrder);
  const [picked, setPicked] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [ran, setRan] = useState(false);

  const line = useMemo(() => runLine(order, config.stations, config.start), [order, config.stations, config.start]);
  const { legs, result } = line;
  const trip = useMemo(() => [config.start, ...map(line.legs, "to")], [config.start, line]);
  const view = useMemo(() => ({ order, trip, run, picked }), [order, trip, run, picked]);
  const count = goalCount(config.stations, config.start, config.goal);
  const stationName = (id: string) => nameOf(config.stations, id);
  const stateName = (id: string) => nameOf(config.states, id);

  const pick = (id: string) => {
    if (picked === null || picked === id) {
      setPicked(picked === id ? null : id);
      return;
    }
    setOrder((o) => swapIds(o, picked, id));
    setPicked(null);
    setRan(false);
  };
  const go = () => {
    setRun((r) => r + 1);
    setRan(true);
  };
  const reset = () => {
    setOrder(config.startOrder);
    setPicked(null);
    setRan(false);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={chn.row()}>
        <span className={lab.label()}>{config.orderLabel}</span>
        {map(order, (id, i) => (
          <React.Fragment key={id}>
            {i > 0 && <span className={chn.orderArrow()}>→</span>}
            <button type="button" onClick={() => pick(id)} className={chn.orderChip({ picked: picked === id })}>
              <RichMathText text={`${stationName(id)} ($${find(config.stations, { id })?.letter ?? id}$)`} />
            </button>
          </React.Fragment>
        ))}
      </div>
      <p className={chn.hint()}>{picked ? fill(config.selectedTemplate, { name: stationName(picked) }) : config.swapHint}</p>
      <div className={chn.row()}>
        <button type="button" onClick={go} className={lab.toggle({ active: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />
          {config.runLabel}
        </button>
        <button type="button" onClick={reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />
          {config.resetLabel}
        </button>
      </div>

      <ChnLine3D
        stations={config.stations}
        states={config.states}
        view={view}
        hint={config.stageHint}
        tag={picked ? `${config.pickedPrefix} ${stationName(picked)}` : null}
        onPick={pick}
      />

      {ran && (
        <div className={chn.panel()} aria-live="polite">
          <span className={lab.label({ caps: true })}>{config.traceLabel}</span>
          <div className={chn.texStack()}>
            <MathTex tex={`(${compositeTex(order, config.stations)})(${stateTex(config.start)}) = ${stateTex(result)}`} />
          </div>
          <ul className={chn.legs()}>
            {map(legs, (l) => (
              <li key={l.station}>{fill(config.legTemplate, { station: stationName(l.station), from: stateName(l.from), to: stateName(l.to) })}</li>
            ))}
          </ul>
          <p className={chn.verdict({ tone: result === config.goal ? "ok" : "bad" })}>
            <RichMathText text={fill(result === config.goal ? config.resultGoal : config.resultOther, { name: stateName(result) })} />
          </p>
        </div>
      )}
      <p className={chn.note()}><RichMathText text={fill(config.countTemplate, count)} /></p>
      <ChnLineTables config={config} />
    </section>
  );
}
