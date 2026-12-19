import React from "react";
import { surface, text } from "@/components/ui/recipes";
import { MathTex } from "../MathTex";
import { RichMathText } from "../RichMathText";
import { conceptFootnote as s } from "../ConceptFootnote.styles";

export interface TexConceptItem {
  readonly id: string;
  readonly kind: "Definisi" | "Proposisi" | "Contoh" | "Latihan" | "Penjelasan";
  readonly label: string;
  readonly formula?: string;
  readonly summary: string;
  readonly connectionNote?: string;
}

const CARD_CLASS_NAME = surface({ variant: "canvas", radius: "2xl", padding: "sm" });
const SUMMARY_CLASS_NAME = text({ size: "sm" });

/** The concept's formula in KaTeX, when it has one. */
function ConceptFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} />
    </div>
  );
}

const ConceptHead = ({ kind, label }: Pick<TexConceptItem, "kind" | "label">) => (
  <div className={s.cardHead()}>
    <span className={s.kind()}>{kind}</span>
    <span className={s.label()}>
      <RichMathText text={label} />
    </span>
  </div>
);

const ConceptSummary = ({ summary }: Pick<TexConceptItem, "summary">) => (
  <p className={SUMMARY_CLASS_NAME}>
    <RichMathText text={summary} />
  </p>
);

/** One OpenLogic concept behind the page: its kind, name, formula and a short summary. */
export function ConceptCard({ concept: { kind, label, formula, summary } }: { readonly concept: TexConceptItem }) {
  return (
    <div className={CARD_CLASS_NAME}>
      <ConceptHead kind={kind} label={label} />
      <ConceptFormula formula={formula} />
      <ConceptSummary summary={summary} />
    </div>
  );
}
