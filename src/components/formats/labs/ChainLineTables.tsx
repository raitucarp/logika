"use client";

import React from "react";
import { map } from "lodash-es";
import type { ChainLineConfiguration } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { stateTex, stationValue } from "./chain-line-math";
import { LAB_LOOKS } from "./lab-looks";
import { otherChain } from "./ChainLabs.styles";
import type { ChainLineState, ChainLineStation } from "@/data/schema/chains-lab-line";

const renderStateChip = ({ color, id, name }: ChainLineState) => {
  const stateStyle: React.CSSProperties = { color };
  return (
    <span key={id} className={otherChain.legendChip()}>
      <span className={otherChain.legendId()} style={stateStyle}>
        ●
      </span>
      <span className={otherChain.legendId()}>{id}</span>
      {name}
    </span>
  );
};

interface ChainLineTablesProps {
  readonly configuration: ChainLineConfiguration;
}

/** Each station written out as a function K → K, state by state, and who is who among the states. */
export function ChainLineTables({ configuration }: ChainLineTablesProps) {
  const stateChips = map(configuration.states, renderStateChip);
  const renderStationFrame = (station: ChainLineStation) => {
    const renderStationRow = ({ id }: ChainLineState) => {
      const stateRowTex = `${stateTex(id)} \\mapsto ${stateTex(stationValue(station, id))}`;
      return <FormulaBox key={id} tex={stateRowTex} />;
    };
    const stationRows = map(configuration.states, renderStationRow);
    const signatureTex = `${station.letter} \\colon ${configuration.statesTex} \\to ${configuration.statesTex}`;
    return (
      <LabelledRow key={station.id} className={otherChain.frame()} label={station.name}>
        <div className={otherChain.texStack()}>
          <FormulaBox tex={signatureTex} />
          {stationRows}
        </div>
      </LabelledRow>
    );
  };
  const stationFrames = map(configuration.stations, renderStationFrame);
  return (
    <div className={otherChain.panel()}>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={configuration.tablesLabel} />
      </span>
      <div className={otherChain.legend()}>{stateChips}</div>
      <div className={otherChain.stationTables()}>{stationFrames}</div>
      <RichLine className={otherChain.hint()} text={configuration.definedNote} />
    </div>
  );
}
