"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { match } from "ts-pattern";
import type { ChnChainConfig, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, POLITE_UPDATES } from "@/components/ui/attributes";
import { FngArrowDiagram } from "./FngArrowDiagram";
import { fill } from "./fnk-kind-math";
import { pickMembers, swapOutcome } from "./chn-chain-math";
import type { ChainState } from "./use-chn-chain";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnSwapPanelProps {
  readonly config: ChnChainConfig;
  readonly state: ChainState;
  readonly members: ChnMember[];
  readonly names: ChnNames;
}

const CHN_SWAP_PANEL_SWAP_ICON = { className: "mr-1.5 inline h-4 w-4" } as const;

/** Swap the order: f ∘ g (g first, then f) is often not even defined, and when it is, it is another function. */
export function ChnSwapPanel({ config, state, members, names }: ChnSwapPanelProps) {
  const [isOpen, setOpen] = useState(false);
  const outcome = swapOutcome(state.sets, state.f, state.g);
  const bMembers = pickMembers(members, state.sets.b);

  const verdict = match(outcome)
    .with({ kind: "undefined" }, ({ y, z }) => ({ tone: "bad" as const, text: fill(config.swapUndefined, { y, z }) }))
    .with({ kind: "other-domain" }, () => ({ tone: "gold" as const, text: config.swapOtherDomain }))
    .with({ kind: "differs" }, ({ x, gf, fg }) => ({ tone: "gold" as const, text: fill(config.swapDiffers, { x, gf, fg }) }))
    .with({ kind: "same" }, () => ({ tone: "ok" as const, text: config.swapSame }))
    .exhaustive();

  const toggleOpen = () => setOpen((wasOpen) => !wasOpen);
  const toggleLabel = isOpen ? config.unswapLabel : config.swapLabel;
  const swapDiagram =
    outcome.kind !== "undefined" ? (
      <div className={chn.frame()}>
        <FngArrowDiagram domain={bMembers} codomain={bMembers} dots={outcome.dots} domainName={names.b} codomainName={names.b} />
      </div>
    ) : null;
  const swapBody = isOpen ? (
    <>
      {swapDiagram}
      <p className={chn.verdict({ tone: verdict.tone })} aria-live={POLITE_UPDATES}>
        <RichMathText text={verdict.text} />
      </p>
    </>
  ) : null;
  const openButtonClassName = lab.toggle({ active: isOpen, outlined: true, shape: "block" });
  return (
    <div className={chn.panel()}>
      <button type={BUTTON_TYPE} onClick={toggleOpen} className={openButtonClassName}>
        <ArrowLeftRight {...CHN_SWAP_PANEL_SWAP_ICON} />
        <RichMathText text={toggleLabel} />
      </button>
      {swapBody}
    </div>
  );
}
