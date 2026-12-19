"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, isEmpty, join, map } from "lodash-es";
import type { FngClothConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, type FunctionalCheck } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

/** One condition of the proposition with its live status; a broken one names every witness column. */
function Check({ isOk, label, detail }: { readonly isOk: boolean; readonly label: string; readonly detail: string }) {
  const Icon = isOk ? CheckCircle2 : XCircle;
  return (
    <li className={fng.check({ ok: isOk })}>
      <Icon className={fng.checkIcon({ ok: isOk })} />
      <span className="space-y-0.5">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

/** Both conditions of the proposition, read off the cloth column by column, and the verdict. */
export function FngConditionChecks({ config, check, domain }: { readonly config: FngClothConfig; readonly check: FunctionalCheck; readonly domain: FngMember[] }) {
  const nameOf = (x: string) => find(domain, { id: x })?.name ?? x;
  const isUniqueOk = isEmpty(check.doubles);
  const isTotalOk = isEmpty(check.empties);
  const uniqueDetail = isUniqueOk
    ? config.uniqueOk
    : join(map(check.doubles, ({ x, ys }) => fillSlots(config.uniqueBreak, { x, name: nameOf(x), y: ys[0], z: ys[1] })), " ");
  const totalDetail = isTotalOk ? config.totalOk : join(map(check.empties, (x) => fillSlots(config.totalBreak, { x, name: nameOf(x) })), " ");

  const verdictText = check.isFunction ? config.verdictYes : config.verdictNo;
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{config.conditionsLabel}</span>
      <ul className={fng.checks()}>
        <Check isOk={isUniqueOk} label={config.uniqueLabel} detail={uniqueDetail} />
        <Check isOk={isTotalOk} label={config.totalLabel} detail={totalDetail} />
      </ul>
      <p className={fng.verdict({ ok: check.isFunction })}>
        <RichMathText text={verdictText} />
      </p>
    </div>
  );
}
