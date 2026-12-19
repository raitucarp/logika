"use client";

import React from "react";
import { filter, find, map } from "lodash-es";
import type { InvBenchConfig, InvChecksCopy, InvMember } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { InvArrowDiagram } from "./InvArrowDiagram";
import type { InvBench } from "./InvBenchControls";
import type { existLines } from "./inv-lines";
import { fill, nameOf, setTexOf, texOf, type judgePair } from "./inv-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inv } from "./InversesLabs.styles";

const FORTH_LINE_CLASS_NAME = inv.legendLine({ tone: "forth" });
const BACK_LINE_CLASS_NAME = inv.legendLine({ tone: "back" });
const EXIST_LABEL_CLASS_NAME = lab.label({ size: "xs", caps: true });

/** The members of both sets, with the names and marks they are shown by. */
interface MemberPools {
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

const membersOf = (ids: string[], pool: InvMember[]) => map(ids, (id) => find(pool, { id }) ?? { id, name: id });

const ArrowLegend = ({ forthLegend, backLegend }: Pick<InvBenchConfig, "forthLegend" | "backLegend">) => (
  <div className={inv.legend()}>
    <span className={inv.legendItem()}><span className={FORTH_LINE_CLASS_NAME} />{forthLegend}</span>
    <span className={inv.legendItem()}><span className={BACK_LINE_CLASS_NAME} />{backLegend}</span>
  </div>
);

interface ArrowBoardProps extends MemberPools {
  readonly config: InvBenchConfig;
  readonly bench: InvBench;
  readonly report: ReturnType<typeof judgePair>;
  readonly gaps: string[];
}

/** f drawn forth and g drawn back by the reader, with the members that do not come home marked. */
export function ArrowBoard({ config, bench, report, gaps, signs, spellings }: ArrowBoardProps) {
  const { state: { g, selected }, m, clickSign, clickSpelling } = bench;
  const { domainLabel, codomainLabel, forthLegend, backLegend, selectedTemplate, pickHint } = config;
  const lostSigns = map(filter(report.left, ({ isOk, back }) => !isOk && back !== undefined), "x");
  const lostSpellings = map(filter(report.right, ({ isOk, x }) => !isOk && x !== undefined), "y");
  const graphHint = selected ? fill(selectedTemplate, { name: nameOf(spellings, selected) }) : pickHint;
  return (
    <div className={prop.graphFrame()}>
      <InvArrowDiagram
        signs={membersOf(m.signs, signs)}
        spellings={membersOf(m.spellings, spellings)}
        f={m.f}
        g={g}
        lostSigns={lostSigns}
        lostSpellings={lostSpellings}
        unreached={gaps}
        domainLabel={domainLabel}
        codomainLabel={codomainLabel}
        selected={selected}
        onSign={clickSign}
        onSpelling={clickSpelling}
      />
      <ArrowLegend forthLegend={forthLegend} backLegend={backLegend} />
      <p className={prop.graphHint()}>
        {graphHint}
      </p>
    </div>
  );
}

interface FunctionTexProps extends MemberPools {
  readonly functionTex: string;
  readonly m: InvBench["m"];
  readonly sets: { readonly domain: string; readonly codomain: string };
}

/** The same function in formulas: its type, its two sets and its values. */
export function FunctionTex({ functionTex, m, sets, signs, spellings }: FunctionTexProps) {
  const setsTex = `${sets.domain} = ${setTexOf(signs, m.signs)},\\quad ${sets.codomain} = ${setTexOf(spellings, m.spellings)}`;
  const valuesTex = map(m.signs, (x) => `f(${texOf(signs, x)}) = ${texOf(spellings, m.f[x])}`).join(",\\; ");
  return (
    <div className={inv.texBox()}>
      <div><MathTex tex={functionTex} /></div>
      <div><MathTex tex={setsTex} /></div>
      <div><MathTex tex={valuesTex} /></div>
    </div>
  );
}

interface ExistenceLinesProps {
  readonly existLabel: InvChecksCopy["existLabel"];
  readonly exist: ReturnType<typeof existLines>;
}

/** Which inverses exist at all, and why. */
export const ExistenceLines = ({ existLabel, exist: { injective, surjective } }: ExistenceLinesProps) => (
  <div className={inv.exist()}>
    <span className={EXIST_LABEL_CLASS_NAME}>{existLabel}</span>
    <p><RichMathText text={injective} /></p>
    <p><RichMathText text={surjective} /></p>
  </div>
);
