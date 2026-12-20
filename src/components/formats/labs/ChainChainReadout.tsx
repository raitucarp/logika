"use client";

import { find, map } from "lodash-es";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionGraphArrowDiagram } from "./FunctionGraphArrowDiagram";
import { dotsTex } from "./function-graph-graph-math";
import { fill } from "./function-kind-kind-math";
import { compose, dotsOf, pickMembers, relativeProduct, traceAll, type Leg } from "./chain-chain-math";
import { LAB_LOOKS } from "./lab-looks";
import { otherChain } from "./ChainLabs.styles";
import type { ChainChainReadoutProps, ComposedArrowsProps, LegTableProps } from "./chain-chain-readout-types";

const CHAIN_CHAIN_READOUT_ELEMENT = { tex: "x" } as const;

/** The composed function drawn straight from A to C. */
function ComposedArrows({
  sets,
  firstAssignment,
  secondAssignment,
  traced,
  configuration,
  members,
  names,
}: ComposedArrowsProps) {
  const assignment = compose(sets.firstSet, firstAssignment, secondAssignment);
  const ringedStart = traced ? [traced.x] : [];
  const litEnd = traced ? [traced.z] : [];
  return (
    <div className={otherChain.frame()}>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={configuration.composedLabel} />
      </span>
      <FunctionGraphArrowDiagram
        domain={pickMembers(members, sets.firstSet)}
        codomain={pickMembers(members, sets.thirdSet)}
        dots={dotsOf(sets.firstSet, assignment)}
        ringedX={ringedStart}
        litY={litEnd}
        domainName={names.firstSet}
        codomainName={names.thirdSet}
      />
      <RichLine className={otherChain.hint()} text={configuration.composedNote} />
    </div>
  );
}

/** Every start, its stop in B and its end in C. */
function LegTable({ legs, onTrace, state, names }: LegTableProps) {
  const renderLegRow = ({ x, y, z }: Leg) => {
    const traceThis = () => onTrace(x);
    return (
      <tr key={x}>
        <td className={otherChain.td()}>
          <button
            type={BUTTON_TYPE}
            onClick={traceThis}
            className={otherChain.traceButton({ active: state.traced === x })}
          >
            {x}
          </button>
        </td>
        <td className={otherChain.td()}>{y}</td>
        <td className={otherChain.td()}>{z}</td>
      </tr>
    );
  };
  const legRows = map(legs, renderLegRow);
  const firstValueTex = `${names.firstFunction}(x)`;
  const secondValueTex = `${names.secondFunction}(${names.firstFunction}(x))`;
  return (
    <table className={otherChain.table()}>
      <thead>
        <tr>
          <th className={otherChain.th()}>
            <MathTex {...CHAIN_CHAIN_READOUT_ELEMENT} />
          </th>
          <th className={otherChain.th()}>
            <MathTex tex={firstValueTex} />
          </th>
          <th className={otherChain.th()}>
            <MathTex tex={secondValueTex} />
          </th>
        </tr>
      </thead>
      <tbody>{legRows}</tbody>
    </table>
  );
}

/** Every walk x → f(x) → g(f(x)), the composite as one picture A → C, and its graph as R_f | R_g. */
export function ChainChainReadout({ configuration, state, members, names, onTrace }: ChainChainReadoutProps) {
  const { sets, firstAssignment, secondAssignment } = state;
  const legs = traceAll(sets.firstSet, firstAssignment, secondAssignment);
  const traced = find(legs, { x: state.traced ?? "" });

  const firstDots = dotsOf(sets.firstSet, firstAssignment);
  const secondDots = dotsOf(sets.secondSet, secondAssignment);
  const product = relativeProduct(sets, firstDots, secondDots);
  const compositeName = `${names.secondFunction} \\circ ${names.firstFunction}`;

  const tracedLine = traced ? (
    <FormulaBox
      className={otherChain.texStack()}
      tex={fill(configuration.traceTex, { x: traced.x, y: traced.y, z: traced.z })}
    />
  ) : null;

  const firstGraphTex = `${names.firstGraph} = ${dotsTex(firstDots)}`;
  const secondGraphTex = `${names.secondGraph} = ${dotsTex(secondDots)}`;
  const productTex = `${names.firstGraph} \\mid ${names.secondGraph} = ${dotsTex(product)} = R_{${compositeName}}`;
  return (
    <LabelledRow className={otherChain.panel()} label={configuration.traceLabel} labelClassName={LAB_LOOKS.capsLabel}>
      <LegTable legs={legs} onTrace={onTrace} state={state} names={names} />
      {tracedLine}
      <ComposedArrows
        sets={sets}
        firstAssignment={firstAssignment}
        secondAssignment={secondAssignment}
        traced={traced}
        configuration={configuration}
        members={members}
        names={names}
      />
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={configuration.productLabel} />
      </span>
      <div className={otherChain.texStack()}>
        <FormulaBox tex={firstGraphTex} />
        <FormulaBox tex={secondGraphTex} />
        <FormulaBox tex={productTex} />
      </div>
      <RichLine className={otherChain.note()} text={configuration.productNote} />
    </LabelledRow>
  );
}
