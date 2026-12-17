import React from "react";
import { container } from "@/components/ui/recipes";
import { errorScene as s } from "./ErrorScene.styles";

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
  <div className={s.code()} aria-label={code} role="img">
    <CodeMarkText code={code} glyph={glyph} />
  </div>
);

/** Extra content under the proof, in its own column; nothing when the page has none. */
function SceneAside({ children }: { readonly children?: React.ReactNode }) {
  if (!children) return null;
  return <div className="self-start lg:col-span-6">{children}</div>;
}

const proofLineOf = (proofLine: string, lineIndex: number) => (
  <li key={proofLine} className={s.proofLine()}>
    <span className={s.proofNumber()}>{lineIndex + 1}.</span>
    <span>{proofLine}</span>
  </li>
);

/** The shared page for errors: a status code turned into a small logic statement, a derivation, an illustration. */
export function ErrorScene({
  code,
  glyph,
  eyebrow,
  formula,
  heading,
  lead,
  image,
  imageAlt,
  proofHeading,
  proof,
  proofConclusion,
  actions,
  children,
}: ErrorSceneProps) {
  const mainClassName = container({ width: "6xl", className: s.main() });
  const proofClassName = s.proof({ className: "lg:col-span-6" });
  const proofLines = proof.map(proofLineOf);

  return (
    <main className={mainClassName}>
      <div className={s.grid()}>
        <div className={s.copy()}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
          <CodeMark code={code} glyph={glyph} />
          <div className={s.formula()}>{formula}</div>
          <h1 className={s.title()}>{heading}</h1>
          <p className={s.lead()}>{lead}</p>
          <div className={s.actions()}>{actions}</div>
        </div>

        <figure className={s.figure()}>
          <div className={s.frame()}>
            <img src={image} alt={imageAlt} className={s.image()} decoding="async" />
          </div>
        </figure>

        <section className={proofClassName}>
          <h2 className={s.proofHeading()}>{proofHeading}</h2>
          <ol className={s.proofList()}>{proofLines}</ol>
          <p className={s.conclusion()}>
            <span className={s.therefore()} aria-hidden="true">
              ∴
            </span>
            <span>{proofConclusion}</span>
          </p>
        </section>

        <SceneAside>{children}</SceneAside>
      </div>
    </main>
  );
}
