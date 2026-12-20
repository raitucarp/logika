"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, isEmpty, join, map } from "lodash-es";
import type { FngClothConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots, type FunctionalCheck } from "./fng-graph-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { fng } from "./FunctionGraphsLabs.styles";

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

/** One condition of the proposition with its live status; a broken one names every witness column. */
function Check({ isOk, label, detail }: { readonly isOk: boolean; readonly label: string; readonly detail: string }) {
  const Icon = isOk ? CheckCircle2 : XCircle;
  return (
    <li className={fng.check({ ok: isOk })}>
      <Icon className={fng.checkIcon({ ok: isOk })} />
      <span {...CHECK_CHECK_WORDS}>
        <span className={LAB_LOOKS.name}>
          <RichMathText text={label} />
        </span>
        <span className={LAB_LOOKS.subtitle}>
          <RichMathText text={detail} />
        </span>
      </span>
    </li>
  );
}

/** Both conditions of the proposition, read off the cloth column by column, and the verdict. */
export function FngConditionChecks({
  config,
  check,
  domain,
}: {
  readonly config: FngClothConfig;
  readonly check: FunctionalCheck;
  readonly domain: FngMember[];
}) {
  const nameOf = (x: string) => find(domain, { id: x })?.name ?? x;
  const isUniqueOk = isEmpty(check.doubles);
  const isTotalOk = isEmpty(check.empties);
  const uniqueDetail = isUniqueOk
    ? config.uniqueOk
    : join(
        map(check.doubles, ({ x, ys }) => fillSlots(config.uniqueBreak, { x, name: nameOf(x), y: ys[0], z: ys[1] })),
        " ",
      );
  const totalDetail = isTotalOk
    ? config.totalOk
    : join(
        map(check.empties, (x) => fillSlots(config.totalBreak, { x, name: nameOf(x) })),
        " ",
      );

  const verdictText = check.isFunction ? config.verdictYes : config.verdictNo;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.conditionsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <ul className={fng.checks()}>
        <Check isOk={isUniqueOk} label={config.uniqueLabel} detail={uniqueDetail} />
        <Check isOk={isTotalOk} label={config.totalLabel} detail={totalDetail} />
      </ul>
      <RichLine className={fng.verdict({ ok: check.isFunction })} text={verdictText} />
    </LabelledRow>
  );
}
