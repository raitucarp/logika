import React from "react";
import { IS_HIDDEN_FROM_READERS, LAZY_LOADING } from "@/components/ui/attributes";
import { container } from "@/components/ui/recipes";
import { errorScene as errorSceneStyles } from "./ErrorScene.styles";
import { map } from "lodash-es";

const CLASS_NAMES = {
  main: container({ width: "6xl", className: errorSceneStyles.main() }),
  proof: errorSceneStyles.proof({ className: "lg:col-span-6" }),
  eyebrow: "text-xs font-semibold uppercase tracking-[0.18em] text-primary",
  aside: "self-start lg:col-span-6",
} as const;
const CODE_MARK_ROLE = "img";
const IMAGE_DECODING = "async";

export interface ErrorSceneProps {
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

interface CodeMarkTextProps {
  readonly code: string;
  readonly glyph?: string;
}

/** The status code; with a glyph, the glyph stands in for its middle character (404 reads 4∅4). */
function CodeMarkText({ code, glyph }: CodeMarkTextProps) {
  if (!glyph) return <>{code}</>;
  const firstCharacter = code.slice(0, 1);
  const restAfterGlyph = code.slice(2);
  return (
    <>
      {firstCharacter}
      <span className={errorSceneStyles.glyph()}>{glyph}</span>
      {restAfterGlyph}
    </>
  );
}

const CodeMark = ({ code, glyph }: CodeMarkTextProps) => (
  <div className={errorSceneStyles.code()} aria-label={code} role={CODE_MARK_ROLE}>
    <CodeMarkText code={code} glyph={glyph} />
  </div>
);

interface SceneAsideProps {
  readonly children?: React.ReactNode;
}

/** Extra content under the proof, in its own column; nothing when the page has none. */
function SceneAside({ children }: SceneAsideProps) {
  if (!children) return null;
  return <div className={CLASS_NAMES.aside}>{children}</div>;
}

const proofLineOf = (proofLine: string, lineIndex: number) => (
  <li key={proofLine} className={errorSceneStyles.proofLine()}>
    <span className={errorSceneStyles.proofNumber()}>{lineIndex + 1}.</span>
    <span>{proofLine}</span>
  </li>
);

type SceneCopyProps = Pick<ErrorSceneProps, "code" | "glyph" | "eyebrow" | "formula" | "heading" | "lead" | "actions">;

/** What went wrong: the status code, its formula, a heading, a lead and the ways out. */
const SceneCopy = ({ code, glyph, eyebrow, formula, heading, lead, actions }: SceneCopyProps) => (
  <div className={errorSceneStyles.copy()}>
    <p className={CLASS_NAMES.eyebrow}>{eyebrow}</p>
    <CodeMark code={code} glyph={glyph} />
    <div className={errorSceneStyles.formula()}>{formula}</div>
    <h1 className={errorSceneStyles.title()}>{heading}</h1>
    <p className={errorSceneStyles.lead()}>{lead}</p>
    <div className={errorSceneStyles.actions()}>{actions}</div>
  </div>
);

type SceneFigureProps = Pick<ErrorSceneProps, "image" | "imageAlt">;

const SceneFigure = ({ image, imageAlt }: SceneFigureProps) => (
  <figure className={errorSceneStyles.figure()}>
    <div className={errorSceneStyles.frame()}>
      <img
        src={image}
        alt={imageAlt}
        className={errorSceneStyles.image()}
        decoding={IMAGE_DECODING}
        loading={LAZY_LOADING}
      />
    </div>
  </figure>
);

type SceneProofProps = Pick<ErrorSceneProps, "proofHeading" | "proof" | "proofConclusion">;

/** The derivation that the page is not there, line by line, with its conclusion. */
function SceneProof({ proofHeading, proof, proofConclusion }: SceneProofProps) {
  const proofLines = map(proof, proofLineOf);
  return (
    <section className={CLASS_NAMES.proof}>
      <h2 className={errorSceneStyles.proofHeading()}>{proofHeading}</h2>
      <ol className={errorSceneStyles.proofList()}>{proofLines}</ol>
      <p className={errorSceneStyles.conclusion()}>
        <span className={errorSceneStyles.therefore()} aria-hidden={IS_HIDDEN_FROM_READERS}>
          ∴
        </span>
        <span>{proofConclusion}</span>
      </p>
    </section>
  );
}

const SceneFrame = ({ children }: SceneAsideProps) => (
  <main className={CLASS_NAMES.main}>
    <div className={errorSceneStyles.grid()}>{children}</div>
  </main>
);

/** The shared page for errors: a status code turned into a small logic statement, a derivation, an illustration. */
export function ErrorScene({
  image,
  imageAlt,
  proofHeading,
  proof,
  proofConclusion,
  children,
  ...sceneCopy
}: ErrorSceneProps) {
  return (
    <SceneFrame>
      <SceneCopy {...sceneCopy} />
      <SceneFigure image={image} imageAlt={imageAlt} />
      <SceneProof proofHeading={proofHeading} proof={proof} proofConclusion={proofConclusion} />
      <SceneAside>{children}</SceneAside>
    </SceneFrame>
  );
}
