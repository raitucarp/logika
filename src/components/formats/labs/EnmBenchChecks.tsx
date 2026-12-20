"use client";

import React from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { head, join } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmChecksCopy } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { EnmReading } from "./enm-check-math";
import { fillSlots } from "./enm-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { enm } from "./EnumerationLabs.styles";

type Tone = "ok" | "bad" | "info";

const ICONS = { ok: CheckCircle2, bad: XCircle, info: Info } as const;

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

function Check({ tone, label, detail }: { readonly tone: Tone; readonly label: string; readonly detail: string }) {
  const Icon = ICONS[tone];
  return (
    <li className={enm.check({ tone })}>
      <Icon className={enm.checkIcon({ tone })} />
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

const ENM_BENCH_CHECKS_REPEAT_CHECK = { tone: "info" } as const;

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
    <LabelledRow className={LAB_STACKS.regular} label={copy.checksLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <ul className={enm.checks()}>
        <Check tone={firstTone} label={copy.firstLabel} detail={firstDetail} />
        <Check tone={strayTone} label={copy.intoLabel} detail={into} />
        <Check tone={coverTone} label={copy.coverLabel} detail={cover} />
        <Check {...ENM_BENCH_CHECKS_REPEAT_CHECK} label={copy.repeatLabel} detail={repeatDetail} />
      </ul>
      <RichLine className={enm.verdict({ ok: reading.isOk })} text={verdictText} />
    </LabelledRow>
  );
}
