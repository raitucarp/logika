"use client";

import React from "react";
import { map } from "lodash-es";
import type { ChnLineConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { stateTex, stationValue } from "./chn-line-math";
import { LAB_LOOKS } from "./lab-looks";
import { chn } from "./ChainLabs.styles";

/** Each station written out as a function K → K, state by state, and who is who among the states. */
export function ChnLineTables({ config }: { readonly config: ChnLineConfig }) {
  const stateChips = map(config.states, ({ color, id, name }) => {
    const stateStyle: React.CSSProperties = { color };
    return (
      <span key={id} className={chn.legendChip()}>
        <span className={chn.legendId()} style={stateStyle}>
          ●
        </span>
        <span className={chn.legendId()}>{id}</span>
        {name}
      </span>
    );
  });
  const stationFrames = map(config.stations, (st) => {
    const stationRows = map(config.states, ({ id }) => {
      const stateRowTex = `${stateTex(id)} \\mapsto ${stateTex(stationValue(st, id))}`;
      return <FormulaBox key={id} tex={stateRowTex} />;
    });
    const signatureTex = `${st.letter} \\colon ${config.statesTex} \\to ${config.statesTex}`;
    return (
      <LabelledRow key={st.id} className={chn.frame()} label={st.name}>
        <div className={chn.texStack()}>
          <FormulaBox tex={signatureTex} />
          {stationRows}
        </div>
      </LabelledRow>
    );
  });
  return (
    <div className={chn.panel()}>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={config.tablesLabel} />
      </span>
      <div className={chn.legend()}>{stateChips}</div>
      <div className={chn.stationTables()}>{stationFrames}</div>
      <RichLine className={chn.hint()} text={config.definedNote} />
    </div>
  );
}
