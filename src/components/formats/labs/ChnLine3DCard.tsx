"use client";

import React, { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { find, map } from "lodash-es";
import type { ChnLineConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, POLITE_UPDATES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChnLine3D } from "./ChnLine3D";
import { ChnLineTables } from "./ChnLineTables";
import { fill, nameOf } from "./fnk-kind-math";
import { compositeTex, goalCount, runLine, stateTex, swapIds } from "./chn-line-math";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { chn } from "./ChainLabs.styles";

/** Lab 3 · the sago line in 3D: put the stations in an order, run the pith through, and see what the composite makes. */
export function ChnLine3DCard({ config }: { readonly config: ChnLineConfig }) {
  const [order, setOrder] = useState(config.startOrder);
  const [picked, setPicked] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [hasRun, setRan] = useState(false);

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

  const orderButtons = map(order, (id, i) => {
    const orderArrow = i > 0 ? <span className={chn.orderArrow()}>→</span> : null;
    const pickStation = () => pick(id);
    const stationText = `${stationName(id)} ($${find(config.stations, { id })?.letter ?? id}$)`;
    return (
      <React.Fragment key={id}>
        {orderArrow}
        <button type={BUTTON_TYPE} onClick={pickStation} className={chn.orderChip({ picked: picked === id })}>
          <RichMathText text={stationText} />
        </button>
      </React.Fragment>
    );
  });
  const pickReadout = picked ? fill(config.selectedTemplate, { name: stationName(picked) }) : config.swapHint;
  const pickedTag = picked ? `${config.pickedPrefix} ${stationName(picked)}` : null;
  const legItems = map(legs, ({ station, from, to }) => (
    <li key={station}>{fill(config.legTemplate, { station: stationName(station), from: stateName(from), to: stateName(to) })}</li>
  ));
  const resultClassName = chn.verdict({ tone: result === config.goal ? "ok" : "bad" });
  const resultText = fill(result === config.goal ? config.resultGoal : config.resultOther, { name: stateName(result) });
  const journeyTex = `(${compositeTex(order, config.stations)})(${stateTex(config.start)}) = ${stateTex(result)}`;
  const tracePanel = hasRun ? (
    <div className={chn.panel()} aria-live={POLITE_UPDATES}>
      <span className={LAB_LOOKS.capsLabel}>{config.traceLabel}</span>
      <FormulaBox className={chn.texStack()} tex={journeyTex} />
      <ul className={chn.legs()}>{legItems}</ul>
      <RichLine className={resultClassName} text={resultText} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={chn.row()} label={config.orderLabel}>
        {orderButtons}
      </LabelledRow>
      <p className={chn.hint()}>{pickReadout}</p>
      <div className={chn.row()}>
        <LabAction icon={Play} label={config.runLabel} onClick={go} className={LAB_BUTTONS.main} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={reset} />
      </div>

      <ChnLine3D stations={config.stations} states={config.states} view={view} hint={config.stageHint} tag={pickedTag} onPick={pick} />

      {tracePanel}
      <RichLine className={chn.note()} text={fill(config.countTemplate, count)} />
      <ChnLineTables config={config} />
    </LabCard>
  );
}
