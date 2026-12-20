"use client";

import React, { useState } from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { LAB_BADGES, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { VENN_PLAYGROUND_CARD, VennPicture, SetPicker } from "./VennPlaygroundCard-parts";

const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

export function VennPlaygroundCard({ config }: { readonly config: UnionsLabConfig }) {
  const [setA, setSetA] = useState<string[]>(["a", "b", "c"]);
  const [setB, setSetB] = useState<string[]>(["b", "c", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const unionAB = config.universe.filter((x) => setA.includes(x) || setB.includes(x));
  const interAB = config.universe.filter((x) => setA.includes(x) && setB.includes(x));
  const diffAB = config.universe.filter((x) => setA.includes(x) && !setB.includes(x));
  const diffBA = config.universe.filter((x) => setB.includes(x) && !setA.includes(x));
  const isDisjoint = interAB.length === 0;

  const disjointBadge = isDisjoint ? <span className={LAB_BADGES.solid}>{config.disjointBadge}</span> : null;
  const setPickers = [
    { label: config.setALabel, axis: "setA" as const, list: setA, set: setSetA },
    { label: config.setBLabel, axis: "setB" as const, list: setB, set: setSetB },
  ].map(({ list, set, axis, label }) => (
    <SetPicker key={label} config={config} list={list} toggleIn={toggleIn} set={set} axis={axis} label={label} />
  ));

  const resultCards = [
    { label: config.cards.union, tex: `A \\cup B = ${fmtSet(unionAB)}` },
    { label: config.cards.intersection, tex: `A \\cap B = ${fmtSet(interAB)}` },
    { label: config.cards.diffAB, tex: `A \\setminus B = ${fmtSet(diffAB)}` },
    { label: config.cards.diffBA, tex: `B \\setminus A = ${fmtSet(diffBA)}` },
  ].map(({ label, tex }) => (
    <div key={label} {...VENN_PLAYGROUND_CARD.resultBox}>
      <div className={LAB_LOOKS.smallCapsLabel}>{label}</div>
      <FormulaBox className={VENN_PLAYGROUND_CARD.resultFormula.className} tex={tex} />
    </div>
  ));
  return (
    <section {...VENN_PLAYGROUND_CARD.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.vennEyebrow} title={config.vennTitle} look={lab.eyebrow()} />
        {disjointBadge}
      </div>

      <div className={LAB_LOOKS.twoColumns}>{setPickers}</div>

      <VennPicture isDisjoint={isDisjoint} diffAB={diffAB} interAB={interAB} diffBA={diffBA} />

      <div {...VENN_PLAYGROUND_CARD.resultGrid}>{resultCards}</div>
    </section>
  );
}
