"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { ChnChainConfig, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { dotsTex } from "./fng-graph-math";
import { fill } from "./fnk-kind-math";
import { compose, dotsOf, pickMembers, relativeProduct, traceAll } from "./chn-chain-math";
import type { ChainState } from "./use-chn-chain";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnChainReadoutProps {
  config: ChnChainConfig;
  state: ChainState;
  members: ChnMember[];
  names: ChnNames;
  onTrace: (x: string) => void;
}

/** Every walk x → f(x) → g(f(x)), the composite as one picture A → C, and its graph as R_f | R_g. */
export function ChnChainReadout({ config, state, members, names, onTrace }: ChnChainReadoutProps) {
  const { sets, f, g } = state;
  const legs = traceAll(sets.a, f, g);
  const traced = find(legs, { x: state.traced ?? "" });
  const gf = compose(sets.a, f, g);
  const fDots = dotsOf(sets.a, f);
  const gDots = dotsOf(sets.b, g);
  const product = relativeProduct(sets, fDots, gDots);
  const gfName = `${names.g} \\circ ${names.f}`;

  return (
    <div className={chn.panel()}>
      <span className={lab.label({ caps: true })}>{config.traceLabel}</span>
      <table className={chn.table()}>
        <thead>
          <tr>
            <th className={chn.th()}><MathTex tex="x" /></th>
            <th className={chn.th()}><MathTex tex={`${names.f}(x)`} /></th>
            <th className={chn.th()}><MathTex tex={`${names.g}(${names.f}(x))`} /></th>
          </tr>
        </thead>
        <tbody>
          {map(legs, (l) => (
            <tr key={l.x}>
              <td className={chn.td()}>
                <button type="button" onClick={() => onTrace(l.x)} className={chn.traceButton({ active: state.traced === l.x })}>{l.x}</button>
              </td>
              <td className={chn.td()}>{l.y}</td>
              <td className={chn.td()}>{l.z}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {traced && (
        <div className={chn.texStack()}>
          <MathTex tex={fill(config.traceTex, { x: traced.x, y: traced.y, z: traced.z })} />
        </div>
      )}

      <div className={chn.frame()}>
        <span className={lab.label({ caps: true })}><RichMathText text={config.composedLabel} /></span>
        <FngArrowDiagram
          domain={pickMembers(members, sets.a)}
          codomain={pickMembers(members, sets.c)}
          dots={dotsOf(sets.a, gf)}
          ringedX={traced ? [traced.x] : []}
          litY={traced ? [traced.z] : []}
          domainName={names.a}
          codomainName={names.c}
        />
        <p className={chn.hint()}><RichMathText text={config.composedNote} /></p>
      </div>

      <span className={lab.label({ caps: true })}><RichMathText text={config.productLabel} /></span>
      <div className={chn.texStack()}>
        <div><MathTex tex={`${names.graphF} = ${dotsTex(fDots)}`} /></div>
        <div><MathTex tex={`${names.graphG} = ${dotsTex(gDots)}`} /></div>
        <div><MathTex tex={`${names.graphF} \\mid ${names.graphG} = ${dotsTex(product)} = R_{${gfName}}`} /></div>
      </div>
      <p className={chn.note()}><RichMathText text={config.productNote} /></p>
    </div>
  );
}
