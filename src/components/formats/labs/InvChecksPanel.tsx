"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { map } from "lodash-es";
import type { InvChecksCopy, InvMember } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { checkLines } from "./inv-lines";
import { texOf, type PairReport } from "./inv-math";
import { lab } from "./lab.styles";
import { inv } from "./InversesLabs.styles";

interface InvChecksPanelProps {
  readonly report: PairReport;
  readonly copy: InvChecksCopy;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

const arrowTex = (a: string, b: string, c: string, via: [string, string]) =>
  `${a} \\xrightarrow{${via[0]}} ${b} \\xrightarrow{${via[1]}} ${c}`;

/** Three live cards (left law, right law, inverse) and every round trip, A → B → A and B → A → B. */
export function InvChecksPanel({ report, copy, signs, spellings }: InvChecksPanelProps) {
  const lines = checkLines(report, copy, { signs, spellings });
  const cards = [
    { key: "left", name: copy.leftName, law: copy.leftLawTex, lit: report.isLeft, line: lines.left },
    { key: "right", name: copy.rightName, law: copy.rightLawTex, lit: report.isRight, line: lines.right },
    { key: "inverse", name: copy.inverseName, law: null, lit: report.isInverse, line: lines.inverse },
  ];
  const mark = (isOk: boolean) => {
    const Icon = isOk ? CheckCircle2 : XCircle;
    return <Icon className={inv.tripMark({ ok: isOk })} />;
  };

  const lampCards = map(cards, ({ law, lit, key, name, line }) => {
    const lawTex = law ? <span className="ml-2 font-normal"><MathTex tex={law} /></span> : null;
    const lampTag = lit ? copy.holdsTag : copy.breaksTag;
    return (
      <div key={key} className={inv.lamp({ lit })} aria-live="polite">
        <div className={inv.lampHead()}>
          <span className={inv.lampName()}>
            {name}
            {lawTex}
          </span>
          <span className={inv.lampTag({ lit })}>{lampTag}</span>
        </div>
        <RichMathText text={line} />
      </div>
    );
  });
  const leftTrips = map(report.left, ({ x, isOk, y, back }) => (
    <li key={x} className={inv.trip({ ok: isOk })}>
      <MathTex tex={arrowTex(texOf(signs, x), texOf(spellings, y), texOf(signs, back), ["f", "g"])} />
      {mark(isOk)}
    </li>
  ));
  const rightTrips = map(report.right, ({ y, isOk, x, back }) => (
    <li key={y} className={inv.trip({ ok: isOk })}>
      <MathTex tex={arrowTex(texOf(spellings, y), texOf(signs, x), texOf(spellings, back), ["g", "f"])} />
      {mark(isOk)}
    </li>
  ));
  return (
    <div className="space-y-3">
      <div className={inv.lamps()}>
        {lampCards}
      </div>
      <span className={lab.label({ size: "xs", caps: true })}>{copy.tripsLabel}</span>
      <div className={inv.trips()}>
        <ul className={inv.tripList()}>
          {leftTrips}
        </ul>
        <ul className={inv.tripList()}>
          {rightTrips}
        </ul>
      </div>
    </div>
  );
}
