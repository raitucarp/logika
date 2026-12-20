"use client";

import React from "react";
import { map, repeat } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfPairDef, ArfTex, ArfUnwrapConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import type { ArfChildren, ArfNode } from "./arf-sets";
import { layerTex, nodeTex } from "./arf-tex";
import { LAB_STACKS } from "./lab-looks";
import { arf } from "./ArithReflectionsLabs.styles";

export interface ArfLayerView {
  readonly node: ArfNode;
  readonly kind: "nat" | "int" | "rat" | "real" | "pair" | "set" | "empty";
  readonly depth: number;
  readonly kids: ArfChildren;
  readonly opened: number | null;
}

interface ArfUnwrapLayerProps {
  readonly layer: ArfLayerView;
  readonly k: number;
  readonly def: ArfPairDef;
  readonly config: ArfUnwrapConfig;
  readonly tex: ArfTex;
  readonly onOpen: (k: number, i: number) => void;
}

/** The colour of a layer's stripe: numbers, pairs, plain sets, and the naturals at the bottom. */
const toneOf = (kind: ArfLayerView["kind"]) =>
  match(kind)
    .with("nat", () => "nat" as const)
    .with("pair", () => "pair" as const)
    .with("set", "empty", () => "set" as const)
    .otherwise(() => "num" as const);

const ARF_UNWRAP_LAYER_OK_VERDICT = { className: arf.verdict({ ok: true }) } as const;

/**
 * One layer of the unwrapped number: what kind of object it is, how many braces still stand above the naturals
 * (drawn as that many "{"), the object written out (it scrolls sideways when long), and its members to open.
 */
export function ArfUnwrapLayer({ layer, k, def, config, tex, onOpen }: ArfUnwrapLayerProps) {
  const { kids } = layer;
  const depthClassName = arf.depth({ tone: layer.depth === 0 ? "teal" : "plain" });
  const depthText = layer.depth === 0 ? "ℕ" : repeat("{", layer.depth);
  const memberChips = map(kids.items, (m, i) => {
    const openMember = () => onOpen(k, i);
    return (
      <button key={i} type={BUTTON_TYPE} onClick={openMember} className={arf.chip({ active: layer.opened === i })}>
        <MathTex tex={nodeTex(m, tex, def)} />
      </button>
    );
  });
  const moreNote = kids.hasMore ? <span className={arf.stepHead()}>{config.moreNote}</span> : null;
  const membersBox =
    kids.items.length > 0 ? (
      <LabelledRow className={LAB_STACKS.close} label={config.membersLabel} labelClassName={arf.stepHead()}>
        <div className={arf.row()}>
          {memberChips}
          {moreNote}
        </div>
      </LabelledRow>
    ) : null;
  const bottomNote = layer.kind === "nat" ? <RichLine className={ARF_UNWRAP_LAYER_OK_VERDICT.className} text={config.bottomNote} /> : null;
  const emptyNote = layer.kind === "empty" ? <RichLine className={ARF_UNWRAP_LAYER_OK_VERDICT.className} text={config.emptyNote} /> : null;
  return (
    <div className={arf.layer({ tone: toneOf(layer.kind) })}>
      <div className={arf.layerHead()}>
        <span>{fill(config.layerHead, { k: k + 1, d: layer.depth })}</span>
        <span className={depthClassName} aria-hidden={IS_HIDDEN_FROM_READERS}>
          {depthText}
        </span>
      </div>
      <RichLine className={arf.kind()} text={config.kinds[layer.kind]} />
      <FormulaBox className={arf.texBox()} tex={layerTex(layer.node, def, tex)} />
      {membersBox}
      {bottomNote}
      {emptyNote}
    </div>
  );
}
