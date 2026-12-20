"use client";

import React from "react";
import { map, repeat } from "lodash-es";
import { match } from "ts-pattern";
import type {
  ArithmetizationPairDefinition,
  ArithmetizationTex,
  ArithmetizationUnwrapConfiguration,
} from "@/data/schema/arithmetic-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import type { ArithmetizationChildren, ArithmetizationNode } from "./arithmetization-set-types";
import { layerTex, nodeTex } from "./arithmetization-tex";
import { LAB_STACKS } from "./lab-looks";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";

export interface ArithmetizationLayerView {
  readonly node: ArithmetizationNode;
  readonly kind: "natural" | "integer" | "rational" | "real" | "pair" | "set" | "empty";
  readonly depth: number;
  readonly kids: ArithmetizationChildren;
  readonly opened: number | null;
}

interface ArithmetizationUnwrapLayerProps {
  readonly layer: ArithmetizationLayerView;
  readonly layerIndex: number;
  readonly definition: ArithmetizationPairDefinition;
  readonly configuration: ArithmetizationUnwrapConfiguration;
  readonly tex: ArithmetizationTex;
  readonly onOpen: (layerIndex: number, index: number) => void;
}

const whenNatural = () => "nat" as const;
const whenPair = () => "pair" as const;
const whenSetOrEmpty = () => "set" as const;
const otherwiseNumber = () => "num" as const;

/** The colour of a layer's stripe: numbers, pairs, plain sets, and the naturals at the bottom. */
const toneOf = (kind: ArithmetizationLayerView["kind"]) =>
  match(kind)
    .with("natural", whenNatural)
    .with("pair", whenPair)
    .with("set", "empty", whenSetOrEmpty)
    .otherwise(otherwiseNumber);

const ARITHMETIZATION_UNWRAP_LAYER_OK_VERDICT = { className: arithmetization.verdict({ ok: true }) } as const;

/**
 * One layer of the unwrapped number: what kind of object it is, how many braces still stand above the naturals
 * (drawn as that many "{"), the object written out (it scrolls sideways when long), and its members to open.
 */
export function ArithmetizationUnwrapLayer({
  layer,
  layerIndex,
  definition,
  configuration,
  tex,
  onOpen,
}: ArithmetizationUnwrapLayerProps) {
  const { kids } = layer;
  const depthClassName = arithmetization.depth({ tone: layer.depth === 0 ? "teal" : "plain" });
  const depthText = layer.depth === 0 ? "ℕ" : repeat("{", layer.depth);
  const renderMemberChip = (item: ArithmetizationNode, index: number) => {
    const openMember = () => onOpen(layerIndex, index);
    return (
      <button
        key={index}
        type={BUTTON_TYPE}
        onClick={openMember}
        className={arithmetization.chip({ active: layer.opened === index })}
      >
        <MathTex tex={nodeTex(item, tex, definition)} />
      </button>
    );
  };
  const memberChips = map(kids.items, renderMemberChip);
  const moreNote = kids.hasMore ? <span className={arithmetization.stepHead()}>{configuration.moreNote}</span> : null;
  const membersBox =
    kids.items.length > 0 ? (
      <LabelledRow
        className={LAB_STACKS.close}
        label={configuration.membersLabel}
        labelClassName={arithmetization.stepHead()}
      >
        <div className={arithmetization.row()}>
          {memberChips}
          {moreNote}
        </div>
      </LabelledRow>
    ) : null;
  const bottomNote =
    layer.kind === "natural" ? (
      <RichLine className={ARITHMETIZATION_UNWRAP_LAYER_OK_VERDICT.className} text={configuration.bottomNote} />
    ) : null;
  const emptyNote =
    layer.kind === "empty" ? (
      <RichLine className={ARITHMETIZATION_UNWRAP_LAYER_OK_VERDICT.className} text={configuration.emptyNote} />
    ) : null;
  return (
    <div className={arithmetization.layer({ tone: toneOf(layer.kind) })}>
      <div className={arithmetization.layerHead()}>
        <span>{fill(configuration.layerHead, { k: layerIndex + 1, d: layer.depth })}</span>
        <span className={depthClassName} aria-hidden={IS_HIDDEN_FROM_READERS}>
          {depthText}
        </span>
      </div>
      <RichLine className={arithmetization.kind()} text={configuration.kinds[layer.kind]} />
      <FormulaBox className={arithmetization.texBox()} tex={layerTex(layer.node, definition, tex)} />
      {membersBox}
      {bottomNote}
      {emptyNote}
    </div>
  );
}
