"use client";

import React from "react";
import { compact, join, map } from "lodash-es";
import type { FnkMember, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { fill, nameOf, type KindVerdict } from "./fnk-kind-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkLampPanelProps {
  readonly verdict: KindVerdict;
  readonly copy: FnkVerdictCopy;
  readonly dancers: FnkMember[];
  readonly mats: FnkMember[];
  /** Letter of the function, filled into the `{{f}}` slot. */
  readonly letter?: string;
}

/** What each lamp says: the reason it lights, or the witness that keeps it dark. */
export function lampLines(verdict: KindVerdict, copy: FnkVerdictCopy, dancers: FnkMember[], mats: FnkMember[], f = "f") {
  const empty = verdict.emptyMats[0];
  const shared = verdict.shared[0];
  const surjective =
    empty === undefined ? fill(copy.surjectiveYes, { f }) : fill(copy.surjectiveNo, { f, y: empty, yName: nameOf(mats, empty) });
  const injective =
    shared === undefined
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
  const reasons = compact([verdict.isSurjective ? null : copy.surjectiveName, verdict.isInjective ? null : copy.injectiveName]);
  const bijective = verdict.isBijective
    ? fill(copy.bijectiveYes, { f })
    : fill(copy.bijectiveNo, { f, reasons: join(reasons, ` ${copy.joinWord} `) });
  return { surjective, injective, bijective };
}

const FNK_LAMP_PANEL_LAMP = { className: "inline-flex items-center gap-2" } as const;

/** Three live lamps: surjective, injective, bijective. */
export function FnkLampPanel({ verdict, copy, dancers, mats, letter = "f" }: FnkLampPanelProps) {
  const lines = lampLines(verdict, copy, dancers, mats, letter);
  const lamps = [
    { key: "surjective", name: copy.surjectiveName, lit: verdict.isSurjective, line: lines.surjective },
    { key: "injective", name: copy.injectiveName, lit: verdict.isInjective, line: lines.injective },
    { key: "bijective", name: copy.bijectiveName, lit: verdict.isBijective, line: lines.bijective },
  ];
  const lampCards = map(lamps, ({ lit, key, name, line }) => {
    const lampTag = lit ? copy.holdsTag : copy.breaksTag;
    return (
      <div key={key} className={fnk.lamp({ lit })} aria-live={POLITE_UPDATES}>
        <div className={fnk.lampHead()}>
          <span {...FNK_LAMP_PANEL_LAMP}>
            <span className={fnk.lampBulb({ lit })} />
            <span className={fnk.lampName()}>{name}</span>
          </span>
          <span className={fnk.lampTag({ lit })}>{lampTag}</span>
        </div>
        <RichMathText text={line} />
      </div>
    );
  });
  return (
    <LabelledRow className={LAB_STACKS.regular} label={copy.lampsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={fnk.lamps()}>{lampCards}</div>
    </LabelledRow>
  );
}
