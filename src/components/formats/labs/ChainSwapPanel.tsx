"use client";

import React, { useState } from "react";
import { PiArrowsLeftRightBold } from "react-icons/pi";
import { match } from "ts-pattern";
import type { ChainChainConfiguration, ChainMember, ChainNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, POLITE_UPDATES } from "@/components/ui/attributes";
import { FunctionGraphArrowDiagram } from "./FunctionGraphArrowDiagram";
import { fill } from "./function-kind-kind-math";
import { pickMembers, swapOutcome } from "./chain-chain-math";
import type { ChainState } from "./use-chain-chain";
import { lab } from "./lab.styles";
import { otherChain } from "./ChainLabs.styles";

interface WhenUndefinedInput {
  y: string;
  z: string;
}

interface WhenDiffersInput {
  x: string;
  compositeValue: string;
  swappedValue: string;
}

interface ChainSwapPanelProps {
  readonly configuration: ChainChainConfiguration;
  readonly state: ChainState;
  readonly members: ChainMember[];
  readonly names: ChainNames;
}

const CHAIN_SWAP_PANEL_SWAP_ICON = { className: "mr-1.5 inline h-4 w-4" } as const;

const toggleOpenForToggleOpen = (wasOpen: boolean) => !wasOpen;

/** Swap the order: f ∘ g (g first, then f) is often not even defined, and when it is, it is another function. */
export function ChainSwapPanel({ configuration, state, members, names }: ChainSwapPanelProps) {
  const [isOpen, setOpen] = useState(false);
  const outcome = swapOutcome(state.sets, state.firstAssignment, state.secondAssignment);
  const secondSetMembers = pickMembers(members, state.sets.secondSet);
  const whenUndefined = ({ y, z }: WhenUndefinedInput) => ({
    tone: "bad" as const,
    text: fill(configuration.swapUndefined, { y, z }),
  });
  const whenOtherDomain = () => ({ tone: "gold" as const, text: configuration.swapOtherDomain });
  const whenDiffers = ({ x, compositeValue, swappedValue }: WhenDiffersInput) => ({
    tone: "gold" as const,
    text: fill(configuration.swapDiffers, { x, gf: compositeValue, fg: swappedValue }),
  });
  const whenSame = () => ({ tone: "ok" as const, text: configuration.swapSame });

  const verdict = match(outcome)
    .with({ kind: "undefined" }, whenUndefined)
    .with({ kind: "other-domain" }, whenOtherDomain)
    .with({ kind: "differs" }, whenDiffers)
    .with({ kind: "same" }, whenSame)
    .exhaustive();

  const toggleOpen = () => setOpen(toggleOpenForToggleOpen);
  const toggleLabel = isOpen ? configuration.unswapLabel : configuration.swapLabel;
  const swapDiagram =
    outcome.kind !== "undefined" ? (
      <div className={otherChain.frame()}>
        <FunctionGraphArrowDiagram
          domain={secondSetMembers}
          codomain={secondSetMembers}
          dots={outcome.dots}
          domainName={names.secondSet}
          codomainName={names.secondSet}
        />
      </div>
    ) : null;
  const swapBody = isOpen ? (
    <>
      {swapDiagram}
      <p className={otherChain.verdict({ tone: verdict.tone })} aria-live={POLITE_UPDATES}>
        <RichMathText text={verdict.text} />
      </p>
    </>
  ) : null;
  const openButtonClassName = lab.toggle({ active: isOpen, outlined: true, shape: "block" });
  return (
    <div className={otherChain.panel()}>
      <button type={BUTTON_TYPE} onClick={toggleOpen} className={openButtonClassName}>
        <PiArrowsLeftRightBold {...CHAIN_SWAP_PANEL_SWAP_ICON} />
        <RichMathText text={toggleLabel} />
      </button>
      {swapBody}
    </div>
  );
}
