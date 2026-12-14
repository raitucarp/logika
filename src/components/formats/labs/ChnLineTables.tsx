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
export function ChnLineTables({ config }: { config: ChnLineConfig }) {
  return (
    <div className={chn.panel()}>
      <span className={lab.label({ caps: true })}><RichMathText text={config.tablesLabel} /></span>
      <div className={chn.legend()}>
        {map(config.states, (s) => (
          <span key={s.id} className={chn.legendChip()}>
            <span className={chn.legendId()} style={{ color: s.color }}>●</span>
            <span className={chn.legendId()}>{s.id}</span>
            {s.name}
          </span>
        ))}
      </div>
      <div className={chn.stationTables()}>
        {map(config.stations, (st) => (
          <div key={st.id} className={chn.frame()}>
            <span className={lab.label()}>{st.name}</span>
            <div className={chn.texStack()}>
              <div><MathTex tex={`${st.letter} \\colon ${config.statesTex} \\to ${config.statesTex}`} /></div>
              {map(config.states, (s) => (
                <div key={s.id}><MathTex tex={`${stateTex(s.id)} \\mapsto ${stateTex(stationValue(st, s.id))}`} /></div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className={chn.hint()}><RichMathText text={config.definedNote} /></p>
    </div>
  );
}
