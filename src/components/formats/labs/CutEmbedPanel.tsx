"use client";

import React, { useState } from "react";
import { compact, filter, find, includes } from "lodash-es";
import type { CutEmbedWords, CutLegend, CutLevel } from "@/data/schema/cuts-lab";
import { RichLine } from "./RichLine";
import { CutLineSvg, type CutMark } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { add, cmp, fracText, type Frac } from "./cut-frac";
import { fromValue, rat } from "./cut-real";
import { below, between } from "./cut-set";
import { fill } from "./inv-math";
import { LAB_STACKS } from "./lab-looks";
import { cut } from "./CutsLabs.styles";

const mk = (row: number, at: Frac | null, tone: CutMark["tone"]): CutMark | null => (at ? { row, at, text: fracText(at), tone } : null);

const CUT_EMBED_PANEL = {
  waterStep: { className: cut.step({ tone: "water" }) },
  goldStep: { className: cut.step({ tone: "gold" }) },
} as const;

/** The embedding p ↦ p_ℝ: the mark p itself stays dry, order is kept (the mark p tells p_ℝ and q_ℝ apart), sums are kept. */
export function CutEmbedPanel({
  words,
  levels,
  legend,
}: {
  readonly words: CutEmbedWords;
  readonly levels: CutLevel[];
  readonly legend: CutLegend;
}) {
  const offered = filter(levels, ({ id, value }) => includes(words.levels, id) && !value.surd);
  const [pId, setP] = useState(offered[0]?.id ?? "");
  const [qId, setQ] = useState(offered[1]?.id ?? offered[0]?.id ?? "");
  const pl = find(offered, { id: pId }) ?? offered[0];
  const ql = find(offered, { id: qId }) ?? offered[0];
  if (!pl || !ql) return null;
  const p = fromValue(pl.value).a;
  const q = fromValue(ql.value).a;
  const near = between(rat(add(p, { p: -1, q: 2 })), rat(p));
  const order = cmp(p, q);
  const [lo, hi] = order <= 0 ? [p, q] : [q, p];
  const pt = fracText(p);
  const qt = fracText(q);
  const rows = [
    { name: pt, sub: words.sub, set: below(rat(p)), tone: "slate" as const },
    { name: qt, sub: words.sub, set: below(rat(q)), tone: "water" as const },
  ];
  const marks = compact([mk(0, p, "coral"), mk(0, near, "water"), order === 0 ? null : mk(order < 0 ? 1 : 0, lo, "gold")]);
  const compare = order === 0 ? fill(words.sameLine, { p: pt }) : fill(words.lessLine, { p: fracText(lo), q: fracText(hi) });

  const selfText = fill(words.selfLine, { p: pt, near: near ? fracText(near) : "" });
  return (
    <div className={LAB_STACKS.widest}>
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips label={words.pLabel} levels={offered} active={[pl.id]} onPick={setP} />
        </div>
        <div className={cut.pickerBox()}>
          <CutLevelChips label={words.qLabel} levels={offered} active={[ql.id]} onPick={setQ} />
        </div>
      </div>
      <div className={cut.board()}>
        <CutLineSvg rows={rows} marks={marks} />
      </div>
      <CutLegendRow legend={legend} />
      <RichLine className={CUT_EMBED_PANEL.waterStep.className} text={selfText} />
      <RichLine className={CUT_EMBED_PANEL.goldStep.className} text={compare} />
      <RichLine className={cut.step()} text={fill(words.sumLine, { p: pt, q: qt, s: fracText(add(p, q)) })} />
    </div>
  );
}
