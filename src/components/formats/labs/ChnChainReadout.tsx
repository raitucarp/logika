"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { ChnChainConfig, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { dotsTex } from "./fng-graph-math";
import { fill, type Assignment } from "./fnk-kind-math";
import { compose, dotsOf, pickMembers, relativeProduct, traceAll, type ChainSets, type Leg } from "./chn-chain-math";
import type { ChainState } from "./use-chn-chain";
import { LAB_LOOKS } from "./lab-looks";
import { chn } from "./ChainLabs.styles";

interface ChnChainReadoutProps {
  readonly config: ChnChainConfig;
  readonly state: ChainState;
  readonly members: ChnMember[];
  readonly names: ChnNames;
  readonly onTrace: (x: string) => void;
}

const CHN_CHAIN_READOUT_ELEMENT = { tex: "x" } as const;

interface ComposedArrowsProps {
  readonly sets: ChainSets;
  readonly f: Assignment;
  readonly g: Assignment;
  readonly traced: Leg | undefined;
  readonly config: ChnChainConfig;
  readonly members: ChnMember[];
  readonly names: ChnNames;
}

/** The composed function drawn straight from A to C. */
function ComposedArrows({ sets, f, g, traced, config, members, names }: ComposedArrowsProps) {
  const gf = compose(sets.a, f, g);
  const ringedStart = traced ? [traced.x] : [];
  const litEnd = traced ? [traced.z] : [];
  return (
    <div className={chn.frame()}>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={config.composedLabel} />
      </span>
      <FngArrowDiagram
        domain={pickMembers(members, sets.a)}
        codomain={pickMembers(members, sets.c)}
        dots={dotsOf(sets.a, gf)}
        ringedX={ringedStart}
        litY={litEnd}
        domainName={names.a}
        codomainName={names.c}
      />
      <RichLine className={chn.hint()} text={config.composedNote} />
    </div>
  );
}

interface LegTableProps {
  readonly legs: Leg[];
  readonly onTrace: (x: string) => void;
  readonly state: ChainState;
  readonly names: ChnNames;
}

/** Every start, its stop in B and its end in C. */
function LegTable({ legs, onTrace, state, names }: LegTableProps) {
  const legRows = map(legs, ({ x, y, z }) => {
    const traceThis = () => onTrace(x);
    return (
      <tr key={x}>
        <td className={chn.td()}>
          <button type={BUTTON_TYPE} onClick={traceThis} className={chn.traceButton({ active: state.traced === x })}>
            {x}
          </button>
        </td>
        <td className={chn.td()}>{y}</td>
        <td className={chn.td()}>{z}</td>
      </tr>
    );
  });
  const firstValueTex = `${names.f}(x)`;
  const secondValueTex = `${names.g}(${names.f}(x))`;
  return (
    <table className={chn.table()}>
      <thead>
        <tr>
          <th className={chn.th()}>
            <MathTex {...CHN_CHAIN_READOUT_ELEMENT} />
          </th>
          <th className={chn.th()}>
            <MathTex tex={firstValueTex} />
          </th>
          <th className={chn.th()}>
            <MathTex tex={secondValueTex} />
          </th>
        </tr>
      </thead>
      <tbody>{legRows}</tbody>
    </table>
  );
}

/** Every walk x → f(x) → g(f(x)), the composite as one picture A → C, and its graph as R_f | R_g. */
export function ChnChainReadout({ config, state, members, names, onTrace }: ChnChainReadoutProps) {
  const { sets, f, g } = state;
  const legs = traceAll(sets.a, f, g);
  const traced = find(legs, { x: state.traced ?? "" });

  const fDots = dotsOf(sets.a, f);
  const gDots = dotsOf(sets.b, g);
  const product = relativeProduct(sets, fDots, gDots);
  const gfName = `${names.g} \\circ ${names.f}`;

  const tracedLine = traced ? (
    <FormulaBox className={chn.texStack()} tex={fill(config.traceTex, { x: traced.x, y: traced.y, z: traced.z })} />
  ) : null;

  const firstGraphTex = `${names.graphF} = ${dotsTex(fDots)}`;
  const secondGraphTex = `${names.graphG} = ${dotsTex(gDots)}`;
  const productTex = `${names.graphF} \\mid ${names.graphG} = ${dotsTex(product)} = R_{${gfName}}`;
  return (
    <LabelledRow className={chn.panel()} label={config.traceLabel} labelClassName={LAB_LOOKS.capsLabel}>
      <LegTable legs={legs} onTrace={onTrace} state={state} names={names} />
      {tracedLine}
      <ComposedArrows sets={sets} f={f} g={g} traced={traced} config={config} members={members} names={names} />
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={config.productLabel} />
      </span>
      <div className={chn.texStack()}>
        <FormulaBox tex={firstGraphTex} />
        <FormulaBox tex={secondGraphTex} />
        <FormulaBox tex={productTex} />
      </div>
      <RichLine className={chn.note()} text={config.productNote} />
    </LabelledRow>
  );
}
