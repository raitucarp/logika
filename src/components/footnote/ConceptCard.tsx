import React from "react";
import { surface, text } from "@/components/ui/recipes";
import { MathTex } from "../MathTex";
import { RichMathText } from "../RichMathText";
import { conceptFootnote as conceptFootnoteStyles } from "../ConceptFootnote.styles";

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

interface ConceptFormulaProps {
  readonly formula?: string;
}

/** The concept's formula in KaTeX, when it has one. */
function ConceptFormula({ formula }: ConceptFormulaProps) {
  if (!formula) return null;
  return (
    <div className={conceptFootnoteStyles.formula()}>
      <MathTex tex={formula} />
    </div>
  );
}

type ConceptHeadProps = Pick<TexConceptItem, "kind" | "label">;

const ConceptHead = ({ kind, label }: ConceptHeadProps) => (
  <div className={conceptFootnoteStyles.cardHead()}>
    <span className={conceptFootnoteStyles.kind()}>{kind}</span>
    <span className={conceptFootnoteStyles.label()}>
      <RichMathText text={label} />
    </span>
  </div>
);

const ConceptSummary = ({ summary }: Pick<TexConceptItem, "summary">) => (
  <p className={SUMMARY_CLASS_NAME}>
    <RichMathText text={summary} />
  </p>
);

interface ConceptCardProps {
  readonly concept: TexConceptItem;
}

interface CardFrameProps {
  readonly children: React.ReactNode;
}

const CardFrame = ({ children }: CardFrameProps) => <div className={CARD_CLASS_NAME}>{children}</div>;

/** One OpenLogic concept behind the page: its kind, name, formula and a short summary. */
export function ConceptCard({ concept: { kind, label, formula, summary } }: ConceptCardProps) {
  return (
    <CardFrame>
      <ConceptHead kind={kind} label={label} />
      <ConceptFormula formula={formula} />
      <ConceptSummary summary={summary} />
    </CardFrame>
  );
}
