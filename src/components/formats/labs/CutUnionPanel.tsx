"use client";

import React, { useState } from "react";
import { compact, constant, find, includes, map, take, without } from "lodash-es";
import { match } from "ts-pattern";
import type { CutLegend, CutUnionWords } from "@/data/schema/cuts-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { CutLineSvg, type CutMark, type CutRow } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { floodsOf, unionView, type UnionMode } from "./cut-union";
import { fromValue, realText } from "./cut-real";
import { below } from "./cut-set";
import { fractionText, type Fraction } from "./cut-fraction";
import { fractionOrDash } from "./cut-check-lines";
import { fill } from "./inverse-math-text";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";
import type { Flood } from "./cut-union";
import { CutUnionBody } from "./CutUnionBody";

type ModeOption = "finite" | "endless";

/** Endless floods drawn as rows (the rest go on, closer and closer). */
const DRAWN = 4;

interface CutUnionPanelProps {
  readonly words: CutUnionWords;
  readonly legend: CutLegend;
}

/** The union tab: pick floods (or the endless run towards √2), see λ = ⋃S, why it is a cut, and why it is the least bound. */
export function CutUnionPanel({ words, legend }: CutUnionPanelProps) {
  const [mode, setMode] = useState<UnionMode>("finite");
  const [chosen, setChosen] = useState<string[]>(words.start);
  const [betaId, setBetaId] = useState(words.candidates[0]?.id ?? "");
  const floods = floodsOf(words, mode, chosen);
  const betaLevel = find(words.candidates, { id: betaId });
  const beta = betaLevel ? fromValue(betaLevel.value) : null;
  const view = unionView(words, mode, floods, beta);
  const toggle = (id: string) => {
    const updateChosen = (current: string[]) => (includes(current, id) ? without(current, id) : [...current, id]);
    return setChosen(updateChosen);
  };
  const lam = view ? realText(view.lambda) : "";
  const createMark = (row: number, at: Fraction | null, tone: CutMark["tone"]): CutMark | null =>
    at ? { row, at, text: fractionText(at), tone } : null;
  const shown = mode === "endless" ? take(floods, DRAWN) : floods;
  const createFloodRow = ({ level }: Flood, index: number) => ({
    name: fill(words.rows.flood, { k: index + 1 }),
    set: below(level),
    tone: "slate" as const,
  });
  const rows: CutRow[] = [
    ...map(shown, createFloodRow),
    ...(view ? [{ name: words.rows.lambda, set: below(view.lambda), tone: "water" as const }] : []),
    ...(view && beta ? [{ name: words.rows.beta, set: below(beta), tone: "gold" as const }] : []),
  ];
  const length = shown.length;
  const marks = view
    ? compact([
        createMark(length, view.q, "water"),
        createMark(length, view.bigger, "gold"),
        createMark(length, view.outside, "coral"),
        createMark(length + 1, view.beta?.witness ?? null, "coral"),
      ])
    : [];
  const whenNotBound = () =>
    fill(words.betaNotBound, {
      beta: betaLevel ? realText(fromValue(betaLevel.value)) : "",
      alpha: view?.beta?.alpha ? realText(view.beta.alpha) : "",
      r: fractionOrDash(view?.beta?.witness),
    });
  const whenAbove = () =>
    fill(words.betaAbove, { beta: beta ? realText(beta) : "", lambda: lam, r: fractionOrDash(view?.beta?.witness) });
  const whenEqual = () => fill(words.betaEqual, { beta: lam });
  const betaLine = match(view?.beta?.kind)
    .with("notBound", whenNotBound)
    .with("above", whenAbove)
    .with("equal", whenEqual)
    .otherwise(constant(null));
  const renderModeButton = (modeOption: ModeOption) => {
    const chooseMode = () => setMode(modeOption);
    const modeLabel = modeOption === "finite" ? words.finiteLabel : words.endless.label;
    const isChosen = mode === modeOption;
    const modeButtonClassName = lab.toggle({ active: isChosen, outlined: true });
    return (
      <button
        key={modeOption}
        type={BUTTON_TYPE}
        onClick={chooseMode}
        aria-pressed={isChosen}
        className={modeButtonClassName}
      >
        {modeLabel}
      </button>
    );
  };

  const modeButtons = map(["finite", "endless"] as const, renderModeButton);
  const floodPicker =
    mode === "finite" ? (
      <CutLevelChips label={words.floodsLabel} levels={words.floods} active={chosen} onPick={toggle} />
    ) : (
      <RichLine className={cut.note()} text={words.endless.note} />
    );
  return (
    <div className={LAB_STACKS.widest}>
      <div className={cut.row()}>{modeButtons}</div>
      {floodPicker}
      <div className={cut.board()}>
        <CutLineSvg rows={rows} marks={marks} />
      </div>
      <CutLegendRow legend={legend} />
      <CutUnionBody
        words={words}
        mode={mode}
        floods={floods}
        view={view}
        betaId={betaId}
        onPickBeta={setBetaId}
        betaLine={betaLine}
      />
    </div>
  );
}
