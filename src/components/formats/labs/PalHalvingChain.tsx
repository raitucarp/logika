"use client";

import React from "react";
import { map, max, range, size } from "lodash-es";
import { LAB_STACKS } from "./lab-looks";
import { pal } from "./PairingAltLabs.styles";

interface PalHalvingChainProps {
  readonly chain: number[];
  readonly chainLabel: string;
  readonly tallyLabel: string;
}

const PAL_HALVING_CHAIN = {
  link: { className: "flex items-center gap-2" },
  halving: { className: "w-8 shrink-0 text-right font-mono-code text-xs text-ink-muted" },
  chainName: { className: "text-xs font-semibold uppercase tracking-wider text-ink-muted" },
  tallyName: { className: "mr-1 text-xs font-semibold text-ink-muted" },
  splitCount: { className: "ml-1 font-mono-code text-sm font-bold text-ink" },
} as const;

/**
 * The canoe split in two again and again: each piece is half as long as the one before, until the
 * length is odd and cannot be split evenly. The gold tally counts the splits; that count is n.
 */
export function PalHalvingChain({ chain, chainLabel, tallyLabel }: PalHalvingChainProps) {
  const top = max(chain) ?? 1;
  const splits = size(chain) - 1;
  const chainRows = map(chain, (v, i) => {
    const halvingMark = i === 0 ? "" : "÷ 2";
    const barStyle: React.CSSProperties = { width: `${Math.max(14, (v / top) * 100)}%` };
    const linkKey = `${i}-${v}`;
    return (
      <div key={linkKey} {...PAL_HALVING_CHAIN.link}>
        <span {...PAL_HALVING_CHAIN.halving}>{halvingMark}</span>
        <div className={pal.piece({ odd: i === splits })} style={barStyle}>
          {v}
        </div>
      </div>
    );
  });
  const tallyMarks = map(range(splits), (i) => <span key={i} className={pal.tallyMark()} />);
  return (
    <div className={LAB_STACKS.regular}>
      <span {...PAL_HALVING_CHAIN.chainName}>{chainLabel}</span>
      <div className={pal.chain()}>{chainRows}</div>
      <div className={pal.tally()}>
        <span {...PAL_HALVING_CHAIN.tallyName}>{tallyLabel}</span>
        {tallyMarks}
        <span {...PAL_HALVING_CHAIN.splitCount}>{splits}</span>
      </div>
    </div>
  );
}
