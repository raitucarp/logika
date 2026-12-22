"use client";

import { PiCaretDoubleDownBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { constant, find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ArithmetizationStart, ArithmetizationPairWords } from "@/data/schema/arithmetic-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { nodeTex, numberTex } from "./arithmetization-tex";
import { useArithmetizationUnwrap } from "./use-arithmetization-unwrap";
import { ArithmetizationUnwrapLayer } from "./ArithmetizationUnwrapLayer";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";
import type { ArithmetizationUnwrapCardProps, Layer, WhenAliasInput } from "./arithmetization-unwrap-card-types";

const ARITHMETIZATION_UNWRAP_CARD = {
  centerTexBox: { className: arithmetization.texBox({ align: "center" }) },
  compareNote: { className: "mt-1 block font-normal" },
} as const;

/**
 * Lab 1 · unwrapping a number: pick 0, −1, ½ or √2 and open it member by member, a set of sets of … of naturals,
 * each layer saying what kind of object it is and how deep the braces still go. The pair switch rebuilds every
 * layer with mirrored pairs ‖a, b‖ or Wiener's pairs: other sets (Wiener's one brace deeper per pair), the same
 * arithmetic; under the mirrored pairs −1 turns out to be the very set the ordinary pairs call 1.
 */
export function ArithmetizationUnwrapCard({ configuration, tex }: ArithmetizationUnwrapCardProps) {
  const state = useArithmetizationUnwrap(configuration);
  const pairWords = find(configuration.pairs, { id: state.definition }) ?? configuration.pairs[0];
  const top = state.layers[0];
  const name = top ? `$${nodeTex(top.node, tex, state.definition)}$` : "";
  const words = { name, pair: pairWords.label };
  const whenSame = () => fill(configuration.sameLine, words);
  const whenAlias = ({ alias }: WhenAliasInput) =>
    fill(configuration.aliasLine, { ...words, alias: `$${numberTex(alias, tex)}$` });
  const whenDiffer = () => fill(configuration.differLine, words);
  const compareLine = match(state.compare)
    .with({ kind: "base" }, constant(configuration.baseLine))
    .with({ kind: "same" }, whenSame)
    .with({ kind: "alias" }, whenAlias)
    .with({ kind: "differ" }, whenDiffer)
    .exhaustive();
  const renderStart = ({ id, label }: ArithmetizationStart) => {
    const chooseStart = () => state.choose(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseStart}
        className={lab.toggle({ active: id === state.start.id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const startButtons = map(configuration.starts, renderStart);
  const renderPairButton = ({ id, label }: ArithmetizationPairWords) => {
    const chooseDefinition = () => state.setDefinition(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseDefinition}
        className={lab.segmentItem({ active: id === state.definition })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const pairButtons = map(configuration.pairs, renderPairButton);
  const renderLayerRow = (layer: Layer, index: number) => {
    const layerKey = `${state.definition}-${index}`;
    return (
      <ArithmetizationUnwrapLayer
        key={layerKey}
        layer={layer}
        layerIndex={index}
        definition={state.definition}
        configuration={configuration}
        tex={tex}
        onOpen={state.open}
      />
    );
  };
  const layerRows = map(state.layers, renderLayerRow);
  const depthClassName = arithmetization.verdict({
    ok: state.compare.kind === "base" || state.compare.kind === "same",
  });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={arithmetization.layout()}>
        <LabelledRow
          className={arithmetization.panel()}
          label={configuration.startsLabel}
          labelClassName={arithmetization.stepHead()}
        >
          <div className={arithmetization.row()}>{startButtons}</div>
        </LabelledRow>
        <LabelledRow
          className={arithmetization.panel()}
          label={configuration.pairLabel}
          labelClassName={arithmetization.stepHead()}
        >
          <div className={LAB_LOOKS.segment}>{pairButtons}</div>
          <FormulaBox className={ARITHMETIZATION_UNWRAP_CARD.centerTexBox.className} tex={pairWords.ruleTex} />
          <RichLine className={arithmetization.stepHead()} text={pairWords.note} />
        </LabelledRow>
      </div>

      <div className={depthClassName}>
        <RichMathText text={fill(configuration.depthLine, { name, d: state.depth, pair: pairWords.label })} />
        <span {...ARITHMETIZATION_UNWRAP_CARD.compareNote}>
          <RichMathText text={compareLine} />
        </span>
      </div>

      <div className={LAB_STACKS.wide}>{layerRows}</div>

      <div className={arithmetization.row()}>
        <LabAction
          icon={PiCaretDoubleDownBold}
          label={configuration.deepLabel}
          onClick={state.deep}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={state.reset} />
      </div>
      <RichLine className={arithmetization.note()} text={configuration.forgetNote} />
    </LabCard>
  );
}
