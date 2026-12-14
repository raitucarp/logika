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
  report: PairReport;
  copy: InvChecksCopy;
  signs: InvMember[];
  spellings: InvMember[];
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
  const mark = (ok: boolean) => {
    const Icon = ok ? CheckCircle2 : XCircle;
    return <Icon className={inv.tripMark({ ok })} />;
  };

  return (
    <div className="space-y-3">
      <div className={inv.lamps()}>
        {map(cards, (c) => (
          <div key={c.key} className={inv.lamp({ lit: c.lit })} aria-live="polite">
            <div className={inv.lampHead()}>
              <span className={inv.lampName()}>
                {c.name}
                {c.law && <span className="ml-2 font-normal"><MathTex tex={c.law} /></span>}
              </span>
              <span className={inv.lampTag({ lit: c.lit })}>{c.lit ? copy.holdsTag : copy.breaksTag}</span>
            </div>
            <RichMathText text={c.line} />
          </div>
        ))}
      </div>
      <span className={lab.label({ size: "xs", caps: true })}>{copy.tripsLabel}</span>
      <div className={inv.trips()}>
        <ul className={inv.tripList()}>
          {map(report.left, (t) => (
            <li key={t.x} className={inv.trip({ ok: t.ok })}>
              <MathTex tex={arrowTex(texOf(signs, t.x), texOf(spellings, t.y), texOf(signs, t.back), ["f", "g"])} />
              {mark(t.ok)}
            </li>
          ))}
        </ul>
        <ul className={inv.tripList()}>
          {map(report.right, (t) => (
            <li key={t.y} className={inv.trip({ ok: t.ok })}>
              <MathTex tex={arrowTex(texOf(spellings, t.y), texOf(signs, t.x), texOf(spellings, t.back), ["g", "f"])} />
              {mark(t.ok)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
