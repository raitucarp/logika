import React from "react";
import type { LearnMoreBlock, SourceExcerptItem } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { learnMore as s } from "./LearnMoreFormat.styles";

const ui = formatsUi.learnMore;
const badges: Record<string, string> = ui.badges;
const tags: Record<string, string> = ui.tags;
const INLINE_MATH = /(\$[^$]+\$)/g;
/** Kinds that carry the highlighted badge: the definitions and propositions. */
const HIGHLIGHTED_KINDS: readonly LearnMoreBlock["kind"][] = ["defn", "prop"];

function ExcerptPiece({ piece }: { readonly piece: string }) {
  const isInlineMath = piece.startsWith("$") && piece.endsWith("$");
  if (isInlineMath) return <MathTex tex={piece.slice(1, -1)} />;
  return <RichMathText text={piece} />;
}

/** Prose whose `$…$` spans are typeset as math and the rest as rich text. */
export function ExcerptText({ text: excerpt }: { readonly text: string }) {
  const pieces = excerpt.split(INLINE_MATH).map((piece, idx) => <ExcerptPiece key={idx} piece={piece} />);
  return <>{pieces}</>;
}

type FormulaTone = "compact" | "surface";

/** A displayed formula under a block, when it has one. */
function BlockFormula({ formula, tone }: { readonly formula?: string; readonly tone?: FormulaTone }) {
  if (!formula) return null;
  return (
    <div className={s.formula({ tone })}>
      <MathTex tex={formula} display />
    </div>
  );
}

function SourceExcerpt({ excerpt: { heading, text: excerptText, formula } }: { readonly excerpt: SourceExcerptItem }) {
  return (
    <div className={surface({ variant: "plain", radius: "xl", padding: "sm", className: "space-y-2" })}>
      <h3 className="font-display text-base font-bold">{heading}</h3>
      <p className={text()}>
        <ExcerptText text={excerptText} />
      </p>
      <BlockFormula formula={formula} tone="compact" />
    </div>
  );
}

/** The excerpts from the source text, shown only when the reader asks for them. */
export function SourceExcerpts({ excerpts, isShown }: { readonly excerpts: readonly SourceExcerptItem[]; readonly isShown: boolean }) {
  if (!isShown || excerpts.length === 0) return null;
  const excerptCards = excerpts.map((excerpt, idx) => <SourceExcerpt key={idx} excerpt={excerpt} />);
  return (
    <section className={surface({ variant: "inset", radius: "2xl", padding: "compact", className: "mt-6 space-y-4" })}>
      <h2 className={s.sourceTitle()}>{ui.sourceSectionTitle}</h2>
      {excerptCards}
    </section>
  );
}

/** A title, unless it only repeats the block's badge. */
function BlockTitle({ title, badge }: { readonly title?: string; readonly badge: string }) {
  if (!title || title.toLowerCase() === badge.toLowerCase()) return null;
  return (
    <span className="font-display text-lg font-bold">
      <RichMathText text={title} />
    </span>
  );
}

function BlockTag({ tag }: { readonly tag?: string }) {
  if (!tag) return null;
  return <span className={s.tag()}>{tags[tag] ?? tag}</span>;
}

/** One block of the reading: plain paragraphs, or a badged card for definitions, examples and the like. */
export function LearnBlock({ block: { kind, title, tag, body, formula } }: { readonly block: LearnMoreBlock }) {
  if (kind === "paragraph") {
    return (
      <div className="space-y-2">
        <p className={s.paragraph()}>
          <RichMathText text={body} />
        </p>
        <BlockFormula formula={formula} tone="surface" />
      </div>
    );
  }
  const badge = badges[kind] ?? kind;
  const isHighlighted = HIGHLIGHTED_KINDS.includes(kind);
  return (
    <div className={surface({ radius: "2xl", padding: "compact", className: "space-y-2.5" })}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={s.badge({ highlight: isHighlighted })}>{badge}</span>
        <BlockTitle title={title} badge={badge} />
        <BlockTag tag={tag} />
      </div>
      <p className={text({ className: "sm:text-base" })}>
        <RichMathText text={body} />
      </p>
      <BlockFormula formula={formula} />
    </div>
  );
}
