"use client";

import React from "react";
import { compact, join, map } from "lodash-es";
import type { FunctionKindMember, FunctionKindVerdictCopy } from "@/data/schema/function-kinds-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { fill, nameOf, type KindVerdict } from "./function-kind-kind-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { functionKind } from "./FunctionKindsLabs.styles";

interface RenderLampCardInput {
  lit: boolean;
  key: string;
  name: string;
  line: string;
}

interface FunctionKindLampPanelProps {
  readonly verdict: KindVerdict;
  readonly copy: FunctionKindVerdictCopy;
  readonly dancers: FunctionKindMember[];
  readonly rugs: FunctionKindMember[];
  /** Letter of the function, filled into the `{{f}}` slot. */
  readonly letter?: string;
}

/** What each lamp says: the reason it lights, or the witness that keeps it dark. */
export function lampLines(
  verdict: KindVerdict,
  copy: FunctionKindVerdictCopy,
  dancers: FunctionKindMember[],
  wovenMaterials: FunctionKindMember[],
  letter = "f"
) {
  const empty = verdict.emptySeats[0];
  const shared = verdict.shared[0];
  const surjective =
    empty === undefined
      ? fill(copy.surjectiveYes, { f: letter })
      : fill(copy.surjectiveNo, { f: letter, y: empty, yName: nameOf(wovenMaterials, empty) });
  const injective =
    shared === undefined
      ? fill(copy.injectiveYes, { f: letter })
      : fill(copy.injectiveNo, {
          f: letter,
          x: shared.dancers[0],
          xName: nameOf(dancers, shared.dancers[0]),
          x2: shared.dancers[1],
          x2Name: nameOf(dancers, shared.dancers[1]),
          y: shared.seat,
          yName: nameOf(wovenMaterials, shared.seat),
        });
  const reasons = compact([
    verdict.isSurjective ? null : copy.surjectiveName,
    verdict.isInjective ? null : copy.injectiveName,
  ]);
  const bijective = verdict.isBijective
    ? fill(copy.bijectiveYes, { f: letter })
    : fill(copy.bijectiveNo, { f: letter, reasons: join(reasons, ` ${copy.joinWord} `) });
  return { surjective, injective, bijective };
}

const FUNCTION_KIND_LAMP_PANEL_LAMP = { className: "inline-flex items-center gap-2" } as const;

/** Three live lamps: surjective, injective, bijective. */
export function FunctionKindLampPanel({ verdict, copy, dancers, rugs, letter = "f" }: FunctionKindLampPanelProps) {
  const lines = lampLines(verdict, copy, dancers, rugs, letter);
  const lamps = [
    { key: "surjective", name: copy.surjectiveName, lit: verdict.isSurjective, line: lines.surjective },
    { key: "injective", name: copy.injectiveName, lit: verdict.isInjective, line: lines.injective },
    { key: "bijective", name: copy.bijectiveName, lit: verdict.isBijective, line: lines.bijective },
  ];
  const renderLampCard = ({ lit, key, name, line }: RenderLampCardInput) => {
    const lampTag = lit ? copy.holdsTag : copy.breaksTag;
    return (
      <div key={key} className={functionKind.lamp({ lit })} aria-live={POLITE_UPDATES}>
        <div className={functionKind.lampHead()}>
          <span {...FUNCTION_KIND_LAMP_PANEL_LAMP}>
            <span className={functionKind.lampBulb({ lit })} />
            <span className={functionKind.lampName()}>{name}</span>
          </span>
          <span className={functionKind.lampTag({ lit })}>{lampTag}</span>
        </div>
        <RichMathText text={line} />
      </div>
    );
  };
  const lampCards = map(lamps, renderLampCard);
  return (
    <LabelledRow className={LAB_STACKS.regular} label={copy.lampsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={functionKind.lamps()}>{lampCards}</div>
    </LabelledRow>
  );
}
