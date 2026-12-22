"use client";

import React, { useMemo, useState } from "react";
import { PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import type { ChainLineConfiguration } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, POLITE_UPDATES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChainLine3D } from "./ChainLine3D";
import { ChainLineTables } from "./ChainLineTables";
import { fill, nameOf } from "./function-kind-kind-math";
import { compositeTex, goalCount, runLine, stateTex, swapIds } from "./chain-line-math";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { otherChain } from "./ChainLabs.styles";
import type { LineLeg } from "./chain-line-math";

const increaseRun = (current: number) => current + 1;

interface ChainLine3DCardProps {
  readonly configuration: ChainLineConfiguration;
}

/** Lab 3 · the sago line in 3D: put the stations in an order, run the pith through, and see what the composite makes. */
export function ChainLine3DCard({ configuration }: ChainLine3DCardProps) {
  const [order, setOrder] = useState(configuration.startOrder);
  const [picked, setPicked] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [hasRun, setRan] = useState(false);

  const line = useMemo(
    () => runLine(order, configuration.stations, configuration.start),
    [order, configuration.stations, configuration.start]
  );
  const { legs, result } = line;
  const trip = useMemo(() => [configuration.start, ...map(line.legs, "to")], [configuration.start, line]);
  const view = useMemo(() => ({ order, trip, run, picked }), [order, trip, run, picked]);
  const count = goalCount(configuration.stations, configuration.start, configuration.goal);
  const stationName = (id: string) => nameOf(configuration.stations, id);
  const stateName = (id: string) => nameOf(configuration.states, id);

  const pick = (id: string) => {
    if (picked === null || picked === id) {
      setPicked(picked === id ? null : id);
      return;
    }
    const updateOrder = (current: string[]) => swapIds(current, picked, id);
    setOrder(updateOrder);
    setPicked(null);
    setRan(false);
  };
  const go = () => {
    setRun(increaseRun);
    setRan(true);
  };
  const reset = () => {
    setOrder(configuration.startOrder);
    setPicked(null);
    setRan(false);
  };
  const renderOrderButton = (id: string, index: number) => {
    const orderArrow = index > 0 ? <span className={otherChain.orderArrow()}>→</span> : null;
    const pickStation = () => pick(id);
    const stationText = `${stationName(id)} ($${find(configuration.stations, { id })?.letter ?? id}$)`;
    return (
      <React.Fragment key={id}>
        {orderArrow}
        <button type={BUTTON_TYPE} onClick={pickStation} className={otherChain.orderChip({ picked: picked === id })}>
          <RichMathText text={stationText} />
        </button>
      </React.Fragment>
    );
  };

  const orderButtons = map(order, renderOrderButton);
  const pickReadout = picked
    ? fill(configuration.selectedTemplate, { name: stationName(picked) })
    : configuration.swapHint;
  const pickedTag = picked ? `${configuration.pickedPrefix} ${stationName(picked)}` : null;
  const renderLegItem = ({ station, from, to }: LineLeg) => (
    <li key={station}>
      {fill(configuration.legTemplate, { station: stationName(station), from: stateName(from), to: stateName(to) })}
    </li>
  );
  const legItems = map(legs, renderLegItem);
  const resultClassName = otherChain.verdict({ tone: result === configuration.goal ? "ok" : "bad" });
  const resultText = fill(result === configuration.goal ? configuration.resultGoal : configuration.resultOther, {
    name: stateName(result),
  });
  const journeyTex = `(${compositeTex(order, configuration.stations)})(${stateTex(configuration.start)}) = ${stateTex(result)}`;
  const tracePanel = hasRun ? (
    <div className={otherChain.panel()} aria-live={POLITE_UPDATES}>
      <span className={LAB_LOOKS.capsLabel}>{configuration.traceLabel}</span>
      <FormulaBox className={otherChain.texStack()} tex={journeyTex} />
      <ul className={otherChain.legs()}>{legItems}</ul>
      <RichLine className={resultClassName} text={resultText} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={otherChain.row()} label={configuration.orderLabel}>
        {orderButtons}
      </LabelledRow>
      <p className={otherChain.hint()}>{pickReadout}</p>
      <div className={otherChain.row()}>
        <LabAction icon={PiPlayBold} label={configuration.runLabel} onClick={go} className={LAB_BUTTONS.main} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={reset} />
      </div>

      <ChainLine3D
        stations={configuration.stations}
        states={configuration.states}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      {tracePanel}
      <RichLine className={otherChain.note()} text={fill(configuration.countTemplate, count)} />
      <ChainLineTables configuration={configuration} />
    </LabCard>
  );
}
