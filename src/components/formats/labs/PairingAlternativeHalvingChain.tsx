"use client";

import React from "react";
import { map, max, range, size } from "lodash-es";
import { LAB_STACKS } from "./lab-looks";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface PairingAlternativeHalvingChainProps {
  readonly chain: number[];
  readonly chainLabel: string;
  readonly tallyLabel: string;
}

const PAIRING_ALTERNATIVE_HALVING_CHAIN = {
  link: { className: "flex items-center gap-2" },
  halving: { className: "w-8 shrink-0 text-right font-mono-code text-xs text-ink-muted" },
  chainName: { className: "text-xs font-semibold uppercase tracking-wider text-ink-muted" },
  tallyName: { className: "mr-1 text-xs font-semibold text-ink-muted" },
  splitCount: { className: "ml-1 font-mono-code text-sm font-bold text-ink" },
} as const;

const renderTallyMark = (splitIndex: number) => <span key={splitIndex} className={pairingAlternative.tallyMark()} />;

/**
 * The canoe split in two again and again: each piece is half as long as the one before, until the
 * length is odd and cannot be split evenly. The gold tally counts the splits; that count is n.
 */
export function PairingAlternativeHalvingChain({ chain, chainLabel, tallyLabel }: PairingAlternativeHalvingChainProps) {
  const top = max(chain) ?? 1;
  const splits = size(chain) - 1;
  const renderChainRow = (pieceLength: number, index: number) => {
    const halvingMark = index === 0 ? "" : "÷ 2";
    const barStyle: React.CSSProperties = { width: `${Math.max(14, (pieceLength / top) * 100)}%` };
    const linkKey = `${index}-${pieceLength}`;
    return (
      <div key={linkKey} {...PAIRING_ALTERNATIVE_HALVING_CHAIN.link}>
        <span {...PAIRING_ALTERNATIVE_HALVING_CHAIN.halving}>{halvingMark}</span>
        <div className={pairingAlternative.piece({ odd: index === splits })} style={barStyle}>
          {pieceLength}
        </div>
      </div>
    );
  };
  const chainRows = map(chain, renderChainRow);
  const tallyMarks = map(range(splits), renderTallyMark);
  return (
    <div className={LAB_STACKS.regular}>
      <span {...PAIRING_ALTERNATIVE_HALVING_CHAIN.chainName}>{chainLabel}</span>
      <div className={pairingAlternative.chain()}>{chainRows}</div>
      <div className={pairingAlternative.tally()}>
        <span {...PAIRING_ALTERNATIVE_HALVING_CHAIN.tallyName}>{tallyLabel}</span>
        {tallyMarks}
        <span {...PAIRING_ALTERNATIVE_HALVING_CHAIN.splitCount}>{splits}</span>
      </div>
    </div>
  );
}
