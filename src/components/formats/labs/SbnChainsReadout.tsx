"use client";

import React from "react";
import { filter, isEmpty, join, map, take } from "lodash-es";
import type { SbnChainsConfig, SbnNames } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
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

const SBN_CHAINS_READOUT = {
  goldStep: { className: sbn.step({ tone: "gold" }) },
  matchTitle: { className: "text-xs font-bold text-ink-muted" },
  matchList: { className: sbn.hList({ className: "mt-1.5" }) },
  okVerdict: { className: sbn.verdict({ ok: true }) },
} as const;

type PickedChainProps = Pick<SbnChainsReadoutProps, "config" | "names"> & {
  readonly pickedNode: SbnNode;
  readonly trace: NonNullable<SbnChainsReadoutProps["trace"]>;
};

/** The picked boat's kind of chain, and the boats before it back to where the chain starts. */
function PickedChain({ config, names, pickedNode, trace }: PickedChainProps) {
  const path = join(
    map(take(trace.path, SHOWN_STEPS), (n) => `${nameOf(n.e)} (${sideName(names, n)})`),
    " ← ",
  );
  const isCut = trace.path.length > SHOWN_STEPS;
  const moreMark = isCut ? ` ${config.pathMore}` : "";
  const boat = `${nameOf(pickedNode.e)} (${sideName(names, pickedNode)})`;
  const chainText = fill(config.chainLine, { boat, kind: config.kinds[trace.kind] });
  return (
    <p {...SBN_CHAINS_READOUT.goldStep}>
      <RichMathText text={chainText} />
      <span className={sbn.why()}>
        {fill(config.pathLine, { path })}
        {moreMark}
      </span>
    </p>
  );
}

/** The picked boat's chain (back to its start), the berthing h boat by boat, and the check that h fills each berth once. */
export function SbnChainsReadout({ config, names, pickedNode, trace, h, back }: SbnChainsReadoutProps) {
  const fromBeyond = filter(back, ({ isSeen }) => !isSeen);

  const chainBody =
    pickedNode && trace ? (
      <PickedChain config={config} names={names} pickedNode={pickedNode} trace={trace} />
    ) : (
      <RichLine className={sbn.step()} text={config.pickHint} />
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
  const beyondList = join(
    map(fromBeyond, ({ b, a }) => `${nameOf(b)} ← ${nameOf(a)}`),
    ", ",
  );
  const beyondNote = !isEmpty(fromBeyond) ? (
    <span className={sbn.why()}>
      <RichMathText text={fill(config.checkBeyond, { list: beyondList })} />
    </span>
  ) : null;
  return (
    <div className={sbn.panel()}>
      {chainBody}

      <RichLine className={sbn.note()} text={config.ruleLine} />
      <div>
        <span {...SBN_CHAINS_READOUT.matchTitle}>
          <RichMathText text={config.hTitle} />
        </span>
        <div {...SBN_CHAINS_READOUT.matchList}>{matchItems}</div>
      </div>
      <p {...SBN_CHAINS_READOUT.okVerdict}>
        <RichMathText text={fill(config.checkLine, { count: back.length })} />
        {beyondNote}
      </p>
      <RichLine className={sbn.note()} text={config.caveat} />
    </div>
  );
}
