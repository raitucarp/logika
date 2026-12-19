"use client";

import React from "react";
import { filter, isEmpty, join, map, take } from "lodash-es";
import type { SbnChainsConfig, SbnNames } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import type { SbnNode, SbnTrace } from "./sbn-chains";
import { nameOf, sameElem, texOf, type Elem } from "./sbn-math";
import { sbn } from "./SchroderLabs.styles";

interface SbnChainsReadoutProps {
  readonly config: SbnChainsConfig;
  readonly names: SbnNames;
  readonly pickedNode: SbnNode | null;
  readonly trace: SbnTrace | null;
  readonly h: { a: Elem; b: Elem; isViaG: boolean }[];
  readonly back: { b: Elem; a: Elem; isSeen: boolean }[];
}

/** Boats shown along a chain line before the rest is cut short. */
const SHOWN_STEPS = 6;

const sideName = ({ ternate, tidore }: SbnNames, { side }: SbnNode) => (side === "ternate" ? ternate : tidore);

/** The picked boat's chain (back to its start), the berthing h boat by boat, and the check that h fills each berth once. */
export function SbnChainsReadout({ config, names, pickedNode, trace, h, back }: SbnChainsReadoutProps) {
  const path = trace ? join(map(take(trace.path, SHOWN_STEPS), (n) => `${nameOf(n.e)} (${sideName(names, n)})`), " ← ") : "";
  const isCut = trace !== null && trace.path.length > SHOWN_STEPS;
  const fromBeyond = filter(back, ({ isSeen }) => !isSeen);

  const moreMark = isCut ? ` ${config.pathMore}` : "";
  const chainBody = pickedNode && trace ? (
    <p className={sbn.step({ tone: "gold" })}>
      <RichMathText text={fill(config.chainLine, { boat: `${nameOf(pickedNode.e)} (${sideName(names, pickedNode)})`, kind: config.kinds[trace.kind] })} />
      <span className={sbn.why()}>{fill(config.pathLine, { path })}{moreMark}</span>
    </p>
  ) : (
    <p className={sbn.step()}><RichMathText text={config.pickHint} /></p>
  );
  const matchItems = map(h, ({ isViaG, a, b }) => {
    const matchClassName = sbn.hItem({ via: isViaG ? "g" : "f", picked: pickedNode?.side === "ternate" && sameElem(pickedNode.e, a) });
    const matchText = fill(isViaG ? config.viaG : config.viaF, { a: texOf(a), b: texOf(b) });
    return (
      <span key={nameOf(a)} className={matchClassName}>
        <RichMathText text={matchText} />
      </span>
    );
  });
  const beyondNote = !isEmpty(fromBeyond) ? (
    <span className={sbn.why()}>
      <RichMathText text={fill(config.checkBeyond, { list: join(map(fromBeyond, ({ b, a }) => `${nameOf(b)} ← ${nameOf(a)}`), ", ") })} />
    </span>
  ) : null;
  return (
    <div className={sbn.panel()}>
      {chainBody}

      <p className={sbn.note()}><RichMathText text={config.ruleLine} /></p>
      <div>
        <span className="text-xs font-bold text-ink-muted"><RichMathText text={config.hTitle} /></span>
        <div className={sbn.hList({ className: "mt-1.5" })}>
          {matchItems}
        </div>
      </div>
      <p className={sbn.verdict({ ok: true })}>
        <RichMathText text={fill(config.checkLine, { count: back.length })} />
        {beyondNote}
      </p>
      <p className={sbn.note()}><RichMathText text={config.caveat} /></p>
    </div>
  );
}
