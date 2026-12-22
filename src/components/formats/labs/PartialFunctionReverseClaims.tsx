"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { every, filter, isEmpty, join, map } from "lodash-es";
import type { PartialFunctionNames, PartialFunctionReverseConfiguration } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots } from "./partial-function-book-math";
import type { ReverseRow } from "./partial-function-reverse-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { partialFunction } from "./PartialLabs.styles";

interface ClaimOneRow {
  readonly x: string;
  readonly y: string;
  readonly back: string | null;
  readonly isOk: boolean;
}
interface ClaimTwoRow {
  readonly y: string;
  readonly xValues: string[];
  readonly isOk: boolean;
}

interface PartialFunctionReverseClaimsProps {
  readonly configuration: PartialFunctionReverseConfiguration;
  readonly names: PartialFunctionNames;
  readonly one: ClaimOneRow[];
  readonly two: ClaimTwoRow[];
  readonly witness: ReverseRow | null;
}

const CLAIM = {
  claim: { className: "block overflow-x-auto" },
  claimWords: { className: "min-w-0 space-y-1" },
} as const;

const renderClaimLine = (line: string) => <MathTex key={line} tex={line} {...CLAIM.claim} />;

interface ClaimProps {
  readonly isOk: boolean;
  readonly label: string;
  readonly lines: string[];
  readonly detail: string;
}

function Claim({ isOk, label, lines, detail }: ClaimProps) {
  const Icon = isOk ? PiCheckCircleBold : PiXCircleBold;
  const claimLines = map(lines, renderClaimLine);
  return (
    <li className={partialFunction.check({ ok: isOk })}>
      <Icon className={partialFunction.checkIcon({ ok: isOk })} />
      <span {...CLAIM.claimWords}>
        <span className={LAB_LOOKS.name}>
          <RichMathText text={label} />
        </span>
        {claimLines}
        <span className={LAB_LOOKS.subtitle}>
          <RichMathText text={detail} />
        </span>
      </span>
    </li>
  );
}

/** The two claims of the problem, checked one member at a time, and whether f is injective. */
export function PartialFunctionReverseClaims({
  configuration,
  names,
  one,
  two,
  witness,
}: PartialFunctionReverseClaimsProps) {
  const { functionLetter: functionName, reverse: reverseName } = names;
  const isOneOk = every(one, "isOk");
  const isTwoOk = every(two, "isOk");
  const createOneLine = ({ x, y, back }: ClaimOneRow) =>
    `${reverseName}(${functionName}(${x})) = ${reverseName}(${y}) ${back ? `= ${back}` : "\\uparrow"}`;
  const oneLines = map(one, createOneLine);
  const createTwoLine = ({ isOk, y }: ClaimTwoRow) =>
    isOk ? `${functionName}(${reverseName}(${y})) = ${y}` : `${reverseName}(${y}) \\uparrow`;
  const twoLines = map(two, createTwoLine);
  const writeFirstBreak = ({ x, y }: ClaimOneRow) => fillSlots(configuration.claim1Break, { x, y });
  const oneDetail = isOneOk ? configuration.claim1Ok : join(map(filter(one, { isOk: false }), writeFirstBreak), " ");
  const writeSecondBreak = ({ y, xValues }: ClaimTwoRow) =>
    fillSlots(configuration.claim2Break, { y, xs: join(xValues, ", ") });
  const twoDetail = isTwoOk ? configuration.claim2Ok : join(map(filter(two, { isOk: false }), writeSecondBreak), " ");
  const verdict = witness
    ? fillSlots(configuration.injectiveNo, { y: witness.y, xs: join(witness.signals, ", ") })
    : configuration.injectiveYes;

  const vacuousNote = isEmpty(one) ? (
    <RichLine className={partialFunction.note()} text={configuration.vacuousNote} />
  ) : null;
  const verdictClassName = partialFunction.verdict({ tone: witness ? "broken" : "total" });
  const verdictText = witness ? configuration.verdictNotInjective : configuration.verdictInjective;
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.claimsLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <ul className={partialFunction.checks()}>
        <Claim isOk={isOneOk} label={configuration.claim1Label} lines={oneLines} detail={oneDetail} />
        <Claim isOk={isTwoOk} label={configuration.claim2Label} lines={twoLines} detail={twoDetail} />
      </ul>
      {vacuousNote}
      <RichLine className={verdictClassName} text={verdict} />
      <RichLine className={partialFunction.note()} text={verdictText} />
    </LabelledRow>
  );
}
