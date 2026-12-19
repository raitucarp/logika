"use client";

import React from "react";
import { map } from "lodash-es";
import type { ChnLineConfig } from "@/data/schema/chains-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { stateTex, stationValue } from "./chn-line-math";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

/** Each station written out as a function K → K, state by state, and who is who among the states. */
export function ChnLineTables({ config }: { readonly config: ChnLineConfig }) {
  const stateChips = map(config.states, ({ color, id, name }) => {
    const stateStyle: React.CSSProperties = { color };
    return (
      <span key={id} className={chn.legendChip()}>
        <span className={chn.legendId()} style={stateStyle}>●</span>
        <span className={chn.legendId()}>{id}</span>
        {name}
      </span>
    );
  });
  const stationFrames = map(config.stations, (st) => {
    const stationRows = map(config.states, ({ id }) => (
      <div key={id}><MathTex tex={`${stateTex(id)} \\mapsto ${stateTex(stationValue(st, id))}`} /></div>
    ));
    return (
      <div key={st.id} className={chn.frame()}>
        <span className={lab.label()}>{st.name}</span>
        <div className={chn.texStack()}>
          <div><MathTex tex={`${st.letter} \\colon ${config.statesTex} \\to ${config.statesTex}`} /></div>
          {stationRows}
        </div>
      </div>
    );
  });
  return (
    <div className={chn.panel()}>
      <span className={lab.label({ caps: true })}><RichMathText text={config.tablesLabel} /></span>
      <div className={chn.legend()}>
        {stateChips}
      </div>
      <div className={chn.stationTables()}>
        {stationFrames}
      </div>
      <p className={chn.hint()}><RichMathText text={config.definedNote} /></p>
    </div>
  );
}
