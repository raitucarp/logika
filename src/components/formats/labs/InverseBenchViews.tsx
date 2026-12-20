"use client";

import React from "react";
import { filter, find, map } from "lodash-es";
import type { InverseBenchConfiguration, InverseChecksCopy, InverseMember } from "@/data/schema/inverses-lab";
import { FormulaBox } from "./FormulaBox";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { InverseArrowDiagram } from "./InverseArrowDiagram";
import type { InverseBench } from "./InverseBenchControls";
import type { existLines } from "./inverse-lines";
import { type judgePair } from "./inverse-math";
import { fill, nameOf, setTexOf, texOf } from "./inverse-math-text";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inverse } from "./InversesLabs.styles";
import type { LeftTrip, RightTrip } from "./inverse-math";

const FORTH_LINE_CLASS_NAME = inverse.legendLine({ tone: "forth" });
const BACK_LINE_CLASS_NAME = inverse.legendLine({ tone: "back" });
const EXIST_LABEL_CLASS_NAME = lab.label({ size: "xs", caps: true });

/** The members of both sets, with the names and marks they are shown by. */
interface MemberPools {
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

const membersOf = (ids: string[], pool: InverseMember[]) => {
  const createMember = (id: string) => find(pool, { id }) ?? { id, name: id };
  return map(ids, createMember);
};

type ArrowLegendProps = Pick<InverseBenchConfiguration, "forthLegend" | "backLegend">;

const ArrowLegend = ({ forthLegend, backLegend }: ArrowLegendProps) => (
  <div className={inverse.legend()}>
    <LegendItem className={inverse.legendItem()} swatch={FORTH_LINE_CLASS_NAME} label={forthLegend} />
    <LegendItem className={inverse.legendItem()} swatch={BACK_LINE_CLASS_NAME} label={backLegend} />
  </div>
);

interface ArrowBoardProps extends MemberPools {
  readonly configuration: InverseBenchConfiguration;
  readonly bench: InverseBench;
  readonly report: ReturnType<typeof judgePair>;
  readonly gaps: string[];
}

const isNotOkAndBack = ({ isOk, back }: LeftTrip) => !isOk && back !== undefined;
const isNotOkAndX = ({ isOk, x }: RightTrip) => !isOk && x !== undefined;

/** f drawn forth and g drawn back by the reader, with the members that do not come home marked. */
export function ArrowBoard({ configuration, bench, report, gaps, signs, spellings }: ArrowBoardProps) {
  const {
    state: { backward, selected },
    map: otherMap,
    clickSign,
    clickSpelling,
  } = bench;
  const { domainLabel, codomainLabel, forthLegend, backLegend, selectedTemplate, pickHint } = configuration;
  const lostSigns = map(filter(report.left, isNotOkAndBack), "x");
  const lostSpellings = map(filter(report.right, isNotOkAndX), "y");
  const graphHint = selected ? fill(selectedTemplate, { name: nameOf(spellings, selected) }) : pickHint;
  return (
    <div className={prop.graphFrame()}>
      <InverseArrowDiagram
        signs={membersOf(otherMap.signs, signs)}
        spellings={membersOf(otherMap.spellings, spellings)}
        firstTable={otherMap.forward}
        secondTable={backward}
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
      <p className={prop.graphHint()}>{graphHint}</p>
    </div>
  );
}

interface FunctionTexProps extends MemberPools {
  readonly functionTex: string;
  readonly inverseMap: InverseBench["map"];
  readonly sets: { readonly domain: string; readonly codomain: string };
}

/** The same function in formulas: its type, its two sets and its values. */
export function FunctionTex({ functionTex, inverseMap, sets, signs, spellings }: FunctionTexProps) {
  const setsTex = `${sets.domain} = ${setTexOf(signs, inverseMap.signs)},\\quad ${sets.codomain} = ${setTexOf(spellings, inverseMap.spellings)}`;
  const writeSignValue = (x: string) => `f(${texOf(signs, x)}) = ${texOf(spellings, inverseMap.forward[x])}`;
  const valuesTex = map(inverseMap.signs, writeSignValue).join(",\\; ");
  return (
    <div className={inverse.texBox()}>
      <FormulaBox tex={functionTex} />
      <FormulaBox tex={setsTex} />
      <FormulaBox tex={valuesTex} />
    </div>
  );
}

interface ExistenceLinesProps {
  readonly existLabel: InverseChecksCopy["existLabel"];
  readonly exist: ReturnType<typeof existLines>;
}

/** Which inverses exist at all, and why. */
export const ExistenceLines = ({ existLabel, exist: { injective, surjective } }: ExistenceLinesProps) => (
  <div className={inverse.exist()}>
    <span className={EXIST_LABEL_CLASS_NAME}>{existLabel}</span>
    <RichLine text={injective} />
    <RichLine text={surjective} />
  </div>
);
