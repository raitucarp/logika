"use client";

import React from "react";
import { compact, join, map } from "lodash-es";
import type { FnkMember, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill, nameOf, type KindVerdict } from "./fnk-kind-math";
import { lab } from "./lab.styles";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkLampPanelProps {
  verdict: KindVerdict;
  copy: FnkVerdictCopy;
  dancers: FnkMember[];
  mats: FnkMember[];
  /** Letter of the function, filled into the `{{f}}` slot. */
  letter?: string;
}

/** What each lamp says: the reason it lights, or the witness that keeps it dark. */
export function lampLines(verdict: KindVerdict, copy: FnkVerdictCopy, dancers: FnkMember[], mats: FnkMember[], f = "f") {
  const empty = verdict.emptyMats[0];
  const shared = verdict.shared[0];
  const surjective = empty === undefined
    ? fill(copy.surjectiveYes, { f })
    : fill(copy.surjectiveNo, { f, y: empty, yName: nameOf(mats, empty) });
  const injective = shared === undefined
    ? fill(copy.injectiveYes, { f })
    : fill(copy.injectiveNo, {
      f,
      x: shared.dancers[0],
      xName: nameOf(dancers, shared.dancers[0]),
      x2: shared.dancers[1],
      x2Name: nameOf(dancers, shared.dancers[1]),
      y: shared.mat,
      yName: nameOf(mats, shared.mat),
    });
  const reasons = compact([verdict.surjective ? null : copy.surjectiveName, verdict.injective ? null : copy.injectiveName]);
  const bijective = verdict.bijective
    ? fill(copy.bijectiveYes, { f })
    : fill(copy.bijectiveNo, { f, reasons: join(reasons, ` ${copy.joinWord} `) });
  return { surjective, injective, bijective };
}

/** Three live lamps: surjective, injective, bijective. */
export function FnkLampPanel({ verdict, copy, dancers, mats, letter = "f" }: FnkLampPanelProps) {
  const lines = lampLines(verdict, copy, dancers, mats, letter);
  const lamps = [
    { key: "surjective", name: copy.surjectiveName, lit: verdict.surjective, line: lines.surjective },
    { key: "injective", name: copy.injectiveName, lit: verdict.injective, line: lines.injective },
    { key: "bijective", name: copy.bijectiveName, lit: verdict.bijective, line: lines.bijective },
  ];
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{copy.lampsLabel}</span>
      <div className={fnk.lamps()}>
        {map(lamps, (l) => (
          <div key={l.key} className={fnk.lamp({ lit: l.lit })} aria-live="polite">
            <div className={fnk.lampHead()}>
              <span className="inline-flex items-center gap-2">
                <span className={fnk.lampBulb({ lit: l.lit })} />
                <span className={fnk.lampName()}>{l.name}</span>
              </span>
              <span className={fnk.lampTag({ lit: l.lit })}>{l.lit ? copy.holdsTag : copy.breaksTag}</span>
            </div>
            <RichMathText text={l.line} />
          </div>
        ))}
      </div>
    </div>
  );
}
