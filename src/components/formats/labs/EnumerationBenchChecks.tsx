"use client";

import React from "react";
import { PiCheckCircleBold, PiInfoBold, PiXCircleBold } from "react-icons/pi";
import { constant, head, join } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationChecksCopy } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { EnumerationReading } from "./enumeration-check-math";
import { fillSlots } from "./enumeration-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { enumeration } from "./EnumerationLabs.styles";

interface WhenMemberMissingInput {
  x: number;
}

interface WhenLateInput {
  x: number;
  lateRank: number;
}

type Tone = "ok" | "bad" | "info";

const ICONS = { ok: PiCheckCircleBold, bad: PiXCircleBold, info: PiInfoBold } as const;

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

interface CheckProps {
  readonly tone: Tone;
  readonly label: string;
  readonly detail: string;
}

function Check({ tone, label, detail }: CheckProps) {
  const Icon = ICONS[tone];
  return (
    <li className={enumeration.check({ tone })}>
      <Icon className={enumeration.checkIcon({ tone })} />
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

const ENUMERATION_BENCH_CHECKS_REPEAT_CHECK = { tone: "info" } as const;

interface EnumerationBenchChecksProps {
  readonly copy: EnumerationChecksCopy;
  readonly reading: EnumerationReading;
}

/** The three conditions of an enumeration of A, live, with a witness door when one fails; repetitions are only noted. */
export function EnumerationBenchChecks({ copy, reading }: EnumerationBenchChecksProps) {
  const into =
    reading.stray === null
      ? copy.intoOk
      : fillSlots(copy.intoBreak, { x: reading.stray.x, n: reading.stray.turn ?? "?" });
  const whenMemberMissing = ({ x }: WhenMemberMissingInput) => fillSlots(copy.coverMissing, { x });
  const whenLate = ({ x, lateRank }: WhenLateInput) => fillSlots(copy.coverLate, { x, k: lateRank });
  const cover = match(reading.cover)
    .with({ kind: "ok" }, constant(copy.coverOk))
    .with({ kind: "missing" }, whenMemberMissing)
    .with({ kind: "late" }, whenLate)
    .with({ kind: "noFirst" }, constant(copy.coverNoFirst))
    .exhaustive();
  const repeat = head(reading.repeats);
  const firstTone = reading.isFirst ? "ok" : "bad";
  const firstDetail = reading.isFirst ? copy.firstOk : copy.firstBreak;
  const strayTone = reading.stray === null ? "ok" : "bad";
  const coverTone = reading.cover.kind === "ok" ? "ok" : "bad";
  const repeatDetail = repeat
    ? fillSlots(copy.repeatSome, { x: repeat.x, ns: join(repeat.turns, ", ") })
    : copy.repeatNone;
  const verdictText = reading.isOk ? copy.verdictOk : copy.verdictBad;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={copy.checksLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <ul className={enumeration.checks()}>
        <Check tone={firstTone} label={copy.firstLabel} detail={firstDetail} />
        <Check tone={strayTone} label={copy.intoLabel} detail={into} />
        <Check tone={coverTone} label={copy.coverLabel} detail={cover} />
        <Check {...ENUMERATION_BENCH_CHECKS_REPEAT_CHECK} label={copy.repeatLabel} detail={repeatDetail} />
      </ul>
      <RichLine className={enumeration.verdict({ ok: reading.isOk })} text={verdictText} />
    </LabelledRow>
  );
}
