"use client";

import React from "react";
import { PiCheckCircleBold, PiCircleDashedBold, PiXCircleBold } from "react-icons/pi";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import type { CheckLine, CheckTone } from "./equinumerosity-check-lines";
import { equinumerosity } from "./EquinumerosityLabs.styles";

interface IconProps {
  readonly tone: CheckTone;
}

const Icon = ({ tone }: IconProps) => {
  const whenOk = () => <PiCheckCircleBold className={equinumerosity.checkIcon({ tone })} />;
  const whenFail = () => <PiXCircleBold className={equinumerosity.checkIcon({ tone })} />;
  const whenSkip = () => <PiCircleDashedBold className={equinumerosity.checkIcon({ tone })} />;
  return match(tone).with("ok", whenOk).with("fail", whenFail).with("skip", whenSkip).exhaustive();
};

interface EquinumerosityMatchChecksProps {
  readonly lines: CheckLine[];
  readonly isBijective: boolean;
  readonly yes: string;
  readonly no: string;
  readonly note: string;
}

/** The bench's three checks and its verdict: a bijection shows "sama banyak", whatever the size of the rows. */
export function EquinumerosityMatchChecks({ lines, isBijective, yes, no, note }: EquinumerosityMatchChecksProps) {
  const renderLine = ({ id, tone, label, text }: CheckLine) => (
    <div key={id} className={equinumerosity.check({ tone })}>
      <Icon tone={tone} />
      <span>
        <span className={equinumerosity.checkLabel()}>{label}</span>
        <RichMathText text={text} />
      </span>
    </div>
  );
  const checkRows = map(lines, renderLine);
  const verdictText = isBijective ? yes : no;
  const failNote = !isBijective ? <RichLine className={equinumerosity.note()} text={note} /> : null;
  return (
    <div className={equinumerosity.panel()}>
      {checkRows}
      <RichLine className={equinumerosity.verdict({ ok: isBijective })} text={verdictText} />
      {failNote}
    </div>
  );
}
