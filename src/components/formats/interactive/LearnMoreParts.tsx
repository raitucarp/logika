import type { LearnMoreBlock, SourceExcerptItem } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { learnMore as learnMoreStyles } from "./LearnMoreFormat.styles";
import type {
  BlockFormulaProps,
  BlockTagProps,
  BlockTitleProps,
  ExcerptPieceProps,
  ExcerptTextProps,
  FormulaTone,
  LearnBlockProps,
  SourceExcerptProps,
  SourceExcerptsProps,
} from "./learn-more-parts-types";
import { startsWith, endsWith, split, map, toLower, includes } from "lodash-es";
import { Section, SectionHeading } from "@/components/ui/Blocks";

const ui = formatsUi.learnMore;
const badges: Record<string, string> = ui.badges;
const tags: Record<string, string> = ui.tags;
const CLASS_NAMES = {
  excerpt: surface({ variant: "plain", radius: "xl", padding: "sm", className: "space-y-2" }),
  excerptTitle: "font-display text-base font-bold",
  excerpts: surface({ variant: "inset", radius: "2xl", padding: "compact", className: "mt-6 space-y-4" }),
  paragraphBlock: "space-y-2",
  card: surface({ radius: "2xl", padding: "compact", className: "space-y-2.5" }),
  cardHead: "flex flex-wrap items-center gap-2",
  cardTitle: "font-display text-lg font-bold",
  cardBody: text({ className: "sm:text-base" }),
} as const;
const INLINE_MATH = /(\$[^$]+\$)/g;
/** Kinds that carry the highlighted badge: the definitions and propositions. */
const HIGHLIGHTED_KINDS: readonly LearnMoreBlock["kind"][] = ["defn", "prop"];

function ExcerptPiece({ piece }: ExcerptPieceProps) {
  const isInlineMath = startsWith(piece, "$") && endsWith(piece, "$");
  const pieceTex = piece.slice(1, -1);
  if (isInlineMath) return <MathTex tex={pieceTex} />;
  return <RichMathText text={piece} />;
}

const renderPiece = (piece: string, index: number) => <ExcerptPiece key={index} piece={piece} />;

/** Prose whose `$…$` spans are typeset as math and the rest as rich text. */
export function ExcerptText({ text: excerpt }: ExcerptTextProps) {
  const pieces = map(split(excerpt, INLINE_MATH), renderPiece);
  return <>{pieces}</>;
}
const EXCERPT_FORMULA_TONE: FormulaTone = "compact";
const PARAGRAPH_FORMULA_TONE: FormulaTone = "surface";
/** A block's formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

/** A displayed formula under a block, when it has one. */
function BlockFormula({ formula, tone }: BlockFormulaProps) {
  if (!formula) return null;
  return (
    <div className={learnMoreStyles.formula({ tone })}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
    </div>
  );
}

function SourceExcerpt({ excerpt: { heading, text: excerptText, formula } }: SourceExcerptProps) {
  return (
    <div className={CLASS_NAMES.excerpt}>
      <h3 className={CLASS_NAMES.excerptTitle}>{heading}</h3>
      <p className={text()}>
        <ExcerptText text={excerptText} />
      </p>
      <BlockFormula formula={formula} tone={EXCERPT_FORMULA_TONE} />
    </div>
  );
}

/** The excerpts from the source text, shown only when the reader asks for them. */
export function SourceExcerpts({ excerpts, isShown }: SourceExcerptsProps) {
  if (!isShown || excerpts.length === 0) return null;
  const renderExcerptCard = (excerpt: SourceExcerptItem, index: number) => (
    <SourceExcerpt key={index} excerpt={excerpt} />
  );
  const excerptCards = map(excerpts, renderExcerptCard);
  return (
    <Section className={CLASS_NAMES.excerpts}>
      <SectionHeading className={learnMoreStyles.sourceTitle()}>{ui.sourceSectionTitle}</SectionHeading>
      {excerptCards}
    </Section>
  );
}

/** A title, unless it only repeats the block's badge. */
function BlockTitle({ title, badge }: BlockTitleProps) {
  if (!title || toLower(title) === toLower(badge)) return null;
  return (
    <span className={CLASS_NAMES.cardTitle}>
      <RichMathText text={title} />
    </span>
  );
}

function BlockTag({ tag }: BlockTagProps) {
  if (!tag) return null;
  const tagText = tags[tag] ?? tag;
  return <span className={learnMoreStyles.tag()}>{tagText}</span>;
}

const ParagraphBlock = ({ block: { body, formula } }: LearnBlockProps) => (
  <div className={CLASS_NAMES.paragraphBlock}>
    <p className={learnMoreStyles.paragraph()}>
      <RichMathText text={body} />
    </p>
    <BlockFormula formula={formula} tone={PARAGRAPH_FORMULA_TONE} />
  </div>
);

/** A definition, example or the like, under a badge that names its kind. */
function BadgedBlock({ block: { kind, title, tag, body, formula } }: LearnBlockProps) {
  const badge = badges[kind] ?? kind;
  const isHighlighted = includes(HIGHLIGHTED_KINDS, kind);
  return (
    <div className={CLASS_NAMES.card}>
      <div className={CLASS_NAMES.cardHead}>
        <span className={learnMoreStyles.badge({ highlight: isHighlighted })}>{badge}</span>
        <BlockTitle title={title} badge={badge} />
        <BlockTag tag={tag} />
      </div>
      <p className={CLASS_NAMES.cardBody}>
        <RichMathText text={body} />
      </p>
      <BlockFormula formula={formula} />
    </div>
  );
}

/** One block of the reading: plain paragraphs, or a badged card for definitions, examples and the like. */
export function LearnBlock({ block }: LearnBlockProps) {
  const isParagraph = block.kind === "paragraph";
  return isParagraph ? <ParagraphBlock block={block} /> : <BadgedBlock block={block} />;
}
