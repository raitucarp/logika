"use client";

import React, { useState } from "react";
import { compact, find, includes, join, map, take, without } from "lodash-es";
import { match } from "ts-pattern";
import type { CutLegend, CutUnionWords } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { CutLineSvg, type CutMark, type CutRow } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { floodsOf, unionView, type UnionMode } from "./cut-union";
import { fromValue, realText } from "./cut-real";
import { below } from "./cut-set";
import { fracText, type Frac } from "./cut-frac";
import { ft } from "./cut-check-lines";
import { fill } from "./inv-math";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

/** Endless floods drawn as rows (the rest go on, closer and closer). */
const DRAWN = 4;
/** Written after the endless run's listed floods. */
const MORE = "…";

/** The union tab: pick floods (or the endless run towards √2), see λ = ⋃S, why it is a cut, and why it is the least bound. */
export function CutUnionPanel({ words, legend }: { words: CutUnionWords; legend: CutLegend }) {
  const [mode, setMode] = useState<UnionMode>("finite");
  const [chosen, setChosen] = useState<string[]>(words.start);
  const [betaId, setBetaId] = useState(words.candidates[0]?.id ?? "");
  const floods = floodsOf(words, mode, chosen);
  const betaLevel = find(words.candidates, { id: betaId });
  const beta = betaLevel ? fromValue(betaLevel.value) : null;
  const view = unionView(words, mode, floods, beta);
  const toggle = (id: string) => setChosen((c) => (includes(c, id) ? without(c, id) : [...c, id]));
  const lam = view ? realText(view.lambda) : "";
  const mk = (row: number, at: Frac | null, tone: CutMark["tone"]): CutMark | null => (at ? { row, at, text: fracText(at), tone } : null);
  const shown = mode === "endless" ? take(floods, DRAWN) : floods;
  const rows: CutRow[] = [
    ...map(shown, (f, i) => ({ name: fill(words.rows.flood, { k: i + 1 }), set: below(f.level), tone: "slate" as const })),
    ...(view ? [{ name: words.rows.lambda, set: below(view.lambda), tone: "water" as const }] : []),
    ...(view && beta ? [{ name: words.rows.beta, set: below(beta), tone: "gold" as const }] : []),
  ];
  const lr = shown.length;
  const marks = view ? compact([mk(lr, view.q, "water"), mk(lr, view.bigger, "gold"), mk(lr, view.outside, "coral"), mk(lr + 1, view.beta?.r ?? null, "coral")]) : [];
  const betaLine = match(view?.beta?.kind)
    .with("notBound", () => fill(words.betaNotBound, { beta: betaLevel ? realText(fromValue(betaLevel.value)) : "", alpha: view?.beta?.alpha ? realText(view.beta.alpha) : "", r: ft(view?.beta?.r) }))
    .with("above", () => fill(words.betaAbove, { beta: beta ? realText(beta) : "", lambda: lam, r: ft(view?.beta?.r) }))
    .with("equal", () => fill(words.betaEqual, { beta: lam }))
    .otherwise(() => null);
  const alpha = view ? realText(view.alpha) : "";

  return (
    <div className="space-y-4">
      <div className={cut.row()}>
        {map(["finite", "endless"] as const, (m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={lab.toggle({ active: mode === m, outlined: true })}>
            {m === "finite" ? words.finiteLabel : words.endless.label}
          </button>
        ))}
      </div>
      {mode === "finite" ? (
        <CutLevelChips label={words.floodsLabel} levels={words.floods} active={chosen} onPick={toggle} />
      ) : (
        <p className={cut.note()}><RichMathText text={words.endless.note} /></p>
      )}
      <div className={cut.board()}><CutLineSvg rows={rows} marks={marks} /></div>
      <CutLegendRow legend={legend} />
      {!view ? (
        <p className={cut.step({ tone: "warn" })}><RichMathText text={words.emptyLine} /></p>
      ) : (
        <div className={cut.panel()}>
          <p className={cut.step({ tone: "water" })}><RichMathText text={fill(words.lambdaLine, { list: join([...map(floods, (f) => realText(f.level)), ...(mode === "endless" ? [MORE] : [])], ", "), lambda: lam })} /></p>
          {mode === "endless" && <p className={cut.step()}><RichMathText text={fill(words.endless.memberLine, { q: ft(view.q), a: alpha })} /></p>}
          <p className={cut.step()}><RichMathText text={fill(words.nonEmptyLine, { alpha, member: ft(view.member), outside: ft(view.outside) })} /></p>
          <p className={cut.step()}><RichMathText text={fill(words.initialLine, { p: ft(view.p), q: ft(view.q), alpha })} /></p>
          <p className={cut.step()}><RichMathText text={fill(words.noMaxLine, { q: ft(view.q), bigger: ft(view.bigger), alpha })} /></p>
          <p className={cut.step({ tone: "water" })}><RichMathText text={fill(words.upperLine, { lambda: lam })} /></p>
          {mode === "endless" && <p className={cut.step({ tone: "gold" })}><RichMathText text={fill(words.endless.notInLine, { lambda: lam })} /></p>}
          <CutLevelChips label={words.candidatesLabel} levels={words.candidates} active={[betaId]} onPick={setBetaId} />
          {betaLine && <p className={cut.verdict({ ok: view.beta?.kind !== "notBound" })}><RichMathText text={betaLine} /></p>}
        </div>
      )}
    </div>
  );
}
