"use client";

import React from "react";
import { map, max, range, size } from "lodash-es";
import { pal } from "./PairingAltLabs.styles";

interface PalHalvingChainProps {
  readonly chain: number[];
  readonly chainLabel: string;
  readonly tallyLabel: string;
}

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
    return (
      <div key={`${i}-${v}`} className="flex items-center gap-2">
        <span className="w-8 shrink-0 text-right font-mono-code text-xs text-ink-muted">{halvingMark}</span>
        <div className={pal.piece({ odd: i === splits })} style={barStyle}>
          {v}
        </div>
      </div>
    );
  });
  const tallyMarks = map(range(splits), (i) => <span key={i} className={pal.tallyMark()} />);
  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{chainLabel}</span>
      <div className={pal.chain()}>
        {chainRows}
      </div>
      <div className={pal.tally()}>
        <span className="mr-1 text-xs font-semibold text-ink-muted">{tallyLabel}</span>
        {tallyMarks}
        <span className="ml-1 font-mono-code text-sm font-bold text-ink">{splits}</span>
      </div>
    </div>
  );
}
