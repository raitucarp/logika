"use client";

import React from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { head, join } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmChecksCopy } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import type { EnmReading } from "./enm-check-math";
import { fillSlots } from "./enm-math";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

type Tone = "ok" | "bad" | "info";

const ICONS = { ok: CheckCircle2, bad: XCircle, info: Info } as const;

function Check({ tone, label, detail }: { readonly tone: Tone; readonly label: string; readonly detail: string }) {
  const Icon = ICONS[tone];
  return (
    <li className={enm.check({ tone })}>
      <Icon className={enm.checkIcon({ tone })} />
      <span className="space-y-0.5">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

/** The three conditions of an enumeration of A, live, with a witness door when one fails; repetitions are only noted. */
export function EnmBenchChecks({ copy, reading }: { readonly copy: EnmChecksCopy; readonly reading: EnmReading }) {
  const into = reading.stray === null ? copy.intoOk : fillSlots(copy.intoBreak, { x: reading.stray.x, n: reading.stray.n ?? "?" });
  const cover = match(reading.cover)
    .with({ kind: "ok" }, () => copy.coverOk)
    .with({ kind: "missing" }, ({ x }) => fillSlots(copy.coverMissing, { x }))
    .with({ kind: "late" }, ({ x, k }) => fillSlots(copy.coverLate, { x, k }))
    .with({ kind: "noFirst" }, () => copy.coverNoFirst)
    .exhaustive();
  const repeat = head(reading.repeats);
  const firstTone = reading.isFirst ? "ok" : "bad";
  const firstDetail = reading.isFirst ? copy.firstOk : copy.firstBreak;
  const strayTone = reading.stray === null ? "ok" : "bad";
  const coverTone = reading.cover.kind === "ok" ? "ok" : "bad";
  const repeatDetail = repeat ? fillSlots(copy.repeatSome, { x: repeat.x, ns: join(repeat.ns, ", ") }) : copy.repeatNone;
  const verdictText = reading.isOk ? copy.verdictOk : copy.verdictBad;
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{copy.checksLabel}</span>
      <ul className={enm.checks()}>
        <Check tone={firstTone} label={copy.firstLabel} detail={firstDetail} />
        <Check tone={strayTone} label={copy.intoLabel} detail={into} />
        <Check tone={coverTone} label={copy.coverLabel} detail={cover} />
        <Check tone="info" label={copy.repeatLabel} detail={repeatDetail} />
      </ul>
      <p className={enm.verdict({ ok: reading.isOk })}>
        <RichMathText text={verdictText} />
      </p>
    </div>
  );
}
