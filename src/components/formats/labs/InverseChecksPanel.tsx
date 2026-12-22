"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { InverseChecksCopy, InverseMember } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { checkLines } from "./inverse-lines";
import { type PairReport } from "./inverse-math";
import { texOf } from "./inverse-math-text";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { inverse } from "./InversesLabs.styles";
import type { LeftTrip, RightTrip } from "./inverse-math";

interface RenderLampCardInput {
  law: string | null;
  lit: boolean;
  key: string;
  name: string;
  line: string;
}

interface InverseChecksPanelProps {
  readonly report: PairReport;
  readonly copy: InverseChecksCopy;
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

const arrowTex = (first: string, second: string, third: string, via: [string, string]) =>
  `${first} \\xrightarrow{${via[0]}} ${second} \\xrightarrow{${via[1]}} ${third}`;

const INVERSE_CHECKS_PANEL_LAW_NOTE = { className: "ml-2 font-normal" } as const;

interface LampCardProps {
  readonly law: string | null;
  readonly lit: boolean;
  readonly copy: InverseChecksCopy;
  readonly name: string;
  readonly line: string;
}

/** One property of the pair, lit when it holds. */
function LampCard({ law, lit, copy, name, line }: LampCardProps) {
  const lawTex = law ? (
    <span {...INVERSE_CHECKS_PANEL_LAW_NOTE}>
      <MathTex tex={law} />
    </span>
  ) : null;
  const lampTag = lit ? copy.holdsTag : copy.breaksTag;
  return (
    <div className={inverse.lamp({ lit })} aria-live={POLITE_UPDATES}>
      <div className={inverse.lampHead()}>
        <span className={inverse.lampName()}>
          {name}
          {lawTex}
        </span>
        <span className={inverse.lampTag({ lit })}>{lampTag}</span>
      </div>
      <RichMathText text={line} />
    </div>
  );
}

/** Three live cards (left law, right law, inverse) and every round trip, A → B → A and B → A → B. */
export function InverseChecksPanel({ report, copy, signs, spellings }: InverseChecksPanelProps) {
  const lines = checkLines(report, copy, { signs, spellings });
  const cards = [
    { key: "left", name: copy.leftName, law: copy.leftLawTex, lit: report.isLeft, line: lines.left },
    { key: "right", name: copy.rightName, law: copy.rightLawTex, lit: report.isRight, line: lines.right },
    { key: "inverse", name: copy.inverseName, law: null, lit: report.isInverse, line: lines.inverse },
  ];
  const mark = (isOk: boolean) => {
    const Icon = isOk ? PiCheckCircleBold : PiXCircleBold;
    return <Icon className={inverse.tripMark({ ok: isOk })} />;
  };
  const renderLampCard = ({ law, lit, key, name, line }: RenderLampCardInput) => (
    <LampCard key={key} law={law} lit={lit} copy={copy} name={name} line={line} />
  );

  const lampCards = map(cards, renderLampCard);
  const renderLeftTrip = ({ x, isOk, y, back }: LeftTrip) => {
    const signTripTex = arrowTex(texOf(signs, x), texOf(spellings, y), texOf(signs, back), ["f", "g"]);
    return (
      <li key={x} className={inverse.trip({ ok: isOk })}>
        <MathTex tex={signTripTex} />
        {mark(isOk)}
      </li>
    );
  };
  const leftTrips = map(report.left, renderLeftTrip);
  const renderRightTrip = ({ y, isOk, x, back }: RightTrip) => {
    const spellingTripTex = arrowTex(texOf(spellings, y), texOf(signs, x), texOf(spellings, back), ["g", "f"]);
    return (
      <li key={y} className={inverse.trip({ ok: isOk })}>
        <MathTex tex={spellingTripTex} />
        {mark(isOk)}
      </li>
    );
  };
  const rightTrips = map(report.right, renderRightTrip);
  return (
    <div className={LAB_STACKS.wide}>
      <div className={inverse.lamps()}>{lampCards}</div>
      <span className={LAB_LOOKS.smallCapsLabel}>{copy.tripsLabel}</span>
      <div className={inverse.trips()}>
        <ul className={inverse.tripList()}>{leftTrips}</ul>
        <ul className={inverse.tripList()}>{rightTrips}</ul>
      </div>
    </div>
  );
}
