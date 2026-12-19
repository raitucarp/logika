import React from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { container } from "@/components/ui/recipes";
import { errorScene as s } from "./ErrorScene.styles";

const CLASS_NAMES = {
  main: container({ width: "6xl", className: s.main() }),
  proof: s.proof({ className: "lg:col-span-6" }),
  eyebrow: "text-xs font-semibold uppercase tracking-[0.18em] text-primary",
  aside: "self-start lg:col-span-6",
} as const;
const CODE_MARK_ROLE = "img";
const IMAGE_DECODING = "async";

export interface ErrorSceneProps {
  /** The status code; a `glyph` replaces its middle character (404 reads 4∅4). */
  readonly code: string;
  readonly glyph?: string;
  readonly eyebrow: string;
  readonly formula: React.ReactNode;
  readonly heading: string;
  readonly lead: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly proofHeading: string;
  readonly proof: readonly string[];
  readonly proofConclusion: string;
  readonly actions: React.ReactNode;
  /** Shown under the proof: suggestions on a 404, the incident code on a 500. */
  readonly children?: React.ReactNode;
}

/** The status code; with a glyph, the glyph stands in for its middle character (404 reads 4∅4). */
function CodeMarkText({ code, glyph }: { readonly code: string; readonly glyph?: string }) {
  if (!glyph) return <>{code}</>;
  const firstCharacter = code.slice(0, 1);
  const restAfterGlyph = code.slice(2);
  return (
    <>
      {firstCharacter}
      <span className={s.glyph()}>{glyph}</span>
      {restAfterGlyph}
    </>
  );
}

const CodeMark = ({ code, glyph }: { readonly code: string; readonly glyph?: string }) => (
  <div className={s.code()} aria-label={code} role={CODE_MARK_ROLE}>
    <CodeMarkText code={code} glyph={glyph} />
  </div>
);

/** Extra content under the proof, in its own column; nothing when the page has none. */
function SceneAside({ children }: { readonly children?: React.ReactNode }) {
  if (!children) return null;
  return <div className={CLASS_NAMES.aside}>{children}</div>;
}

const proofLineOf = (proofLine: string, lineIndex: number) => (
  <li key={proofLine} className={s.proofLine()}>
    <span className={s.proofNumber()}>{lineIndex + 1}.</span>
    <span>{proofLine}</span>
  </li>
);

type SceneCopyProps = Pick<ErrorSceneProps, "code" | "glyph" | "eyebrow" | "formula" | "heading" | "lead" | "actions">;

/** What went wrong: the status code, its formula, a heading, a lead and the ways out. */
const SceneCopy = ({ code, glyph, eyebrow, formula, heading, lead, actions }: SceneCopyProps) => (
  <div className={s.copy()}>
    <p className={CLASS_NAMES.eyebrow}>{eyebrow}</p>
    <CodeMark code={code} glyph={glyph} />
    <div className={s.formula()}>{formula}</div>
    <h1 className={s.title()}>{heading}</h1>
    <p className={s.lead()}>{lead}</p>
    <div className={s.actions()}>{actions}</div>
  </div>
);

const SceneFigure = ({ image, imageAlt }: Pick<ErrorSceneProps, "image" | "imageAlt">) => (
  <figure className={s.figure()}>
    <div className={s.frame()}>
      <img src={image} alt={imageAlt} className={s.image()} decoding={IMAGE_DECODING} />
    </div>
  </figure>
);

/** The derivation that the page is not there, line by line, with its conclusion. */
function SceneProof({ proofHeading, proof, proofConclusion }: Pick<ErrorSceneProps, "proofHeading" | "proof" | "proofConclusion">) {
  const proofLines = proof.map(proofLineOf);
  return (
    <section className={CLASS_NAMES.proof}>
      <h2 className={s.proofHeading()}>{proofHeading}</h2>
      <ol className={s.proofList()}>{proofLines}</ol>
      <p className={s.conclusion()}>
        <span className={s.therefore()} aria-hidden={IS_HIDDEN_FROM_READERS}>
          ∴
        </span>
        <span>{proofConclusion}</span>
      </p>
    </section>
  );
}

/** The shared page for errors: a status code turned into a small logic statement, a derivation, an illustration. */
export function ErrorScene({ image, imageAlt, proofHeading, proof, proofConclusion, children, ...sceneCopy }: ErrorSceneProps) {
  return (
    <main className={CLASS_NAMES.main}>
      <div className={s.grid()}>
        <SceneCopy {...sceneCopy} />
        <SceneFigure image={image} imageAlt={imageAlt} />
        <SceneProof proofHeading={proofHeading} proof={proof} proofConclusion={proofConclusion} />
        <SceneAside>{children}</SceneAside>
      </div>
    </main>
  );
}
