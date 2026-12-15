import React from "react";
import { container } from "@/components/ui/recipes";
import { errorScene as s } from "./ErrorScene.styles";

export interface ErrorSceneProps {
  /** The status code; a `glyph` replaces its middle character (404 reads 4∅4). */
  code: string;
  glyph?: string;
  eyebrow: string;
  formula: React.ReactNode;
  heading: string;
  lead: string;
  image: string;
  imageAlt: string;
  proofHeading: string;
  proof: string[];
  proofConclusion: string;
  actions: React.ReactNode;
  /** Shown under the proof: suggestions on a 404, the incident code on a 500. */
  children?: React.ReactNode;
}

const CodeMark = ({ code, glyph }: { code: string; glyph?: string }) => (
  <div className={s.code()} aria-label={code} role="img">
    {glyph ? (
      <>
        {code.slice(0, 1)}
        <span className={s.glyph()}>{glyph}</span>
        {code.slice(2)}
      </>
    ) : (
      code
    )}
  </div>
);

/** The shared page for errors: a status code turned into a small logic statement, a derivation, an illustration. */
export function ErrorScene(props: ErrorSceneProps) {
  const { code, glyph, eyebrow, formula, heading, lead, image, imageAlt, proofHeading, proof, proofConclusion, actions, children } =
    props;

  return (
    <main className={container({ width: "6xl", className: s.main() })}>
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

        <section className={s.proof({ className: "lg:col-span-6" })}>
          <h2 className={s.proofHeading()}>{proofHeading}</h2>
          <ol className={s.proofList()}>
            {proof.map((line, i) => (
              <li key={line} className={s.proofLine()}>
                <span className={s.proofNumber()}>{i + 1}.</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
          <p className={s.conclusion()}>
            <span className={s.therefore()} aria-hidden="true">
              ∴
            </span>
            <span>{proofConclusion}</span>
          </p>
        </section>

        {children && <div className="self-start lg:col-span-6">{children}</div>}
      </div>
    </main>
  );
}
