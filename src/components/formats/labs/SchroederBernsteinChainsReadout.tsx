"use client";

import React from "react";
import { filter, isEmpty, join, map, take } from "lodash-es";
import type { SchroederBernsteinChainsConfiguration, SchroederBernsteinNames } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import type { SchroederBernsteinNode, SchroederBernsteinTrace } from "./schroeder-bernstein-chains";
import { nameOf, sameElement, texOf, type Element } from "./schroeder-bernstein-math";
import { schroederBernstein } from "./SchroderLabs.styles";

interface IsNotSeenInput {
  isSeen: boolean;
}

interface RenderMatchItemInput {
  isBackwardLink: boolean;
  firstElement: Element;
  secondElement: Element;
}

interface WriteBerthSourceInput {
  secondElement: Element;
  firstElement: Element;
}

interface SchroederBernsteinChainsReadoutProps {
  readonly configuration: SchroederBernsteinChainsConfiguration;
  readonly names: SchroederBernsteinNames;
  readonly pickedNode: SchroederBernsteinNode | null;
  readonly trace: SchroederBernsteinTrace | null;
  readonly bijection: { firstElement: Element; secondElement: Element; isBackwardLink: boolean }[];
  readonly back: { secondElement: Element; firstElement: Element; isSeen: boolean }[];
}

/** Boats shown along a chain line before the rest is cut short. */
const SHOWN_STEPS = 6;

const sideName = ({ ternate, tidore }: SchroederBernsteinNames, { side }: SchroederBernsteinNode) =>
  side === "ternate" ? ternate : tidore;

const SCHROEDER_BERNSTEIN_CHAINS_READOUT = {
  goldStep: { className: schroederBernstein.step({ tone: "gold" }) },
  matchTitle: { className: "text-xs font-bold text-ink-muted" },
  matchList: { className: schroederBernstein.heightList({ className: "mt-1.5" }) },
  okVerdict: { className: schroederBernstein.verdict({ ok: true }) },
} as const;

type PickedChainProps = Pick<SchroederBernsteinChainsReadoutProps, "configuration" | "names"> & {
  readonly pickedNode: SchroederBernsteinNode;
  readonly trace: NonNullable<SchroederBernsteinChainsReadoutProps["trace"]>;
};

/** The picked boat's kind of chain, and the boats before it back to where the chain starts. */
function PickedChain({ configuration, names, pickedNode, trace }: PickedChainProps) {
  const writePathStep = (node: SchroederBernsteinNode) => `${nameOf(node.element)} (${sideName(names, node)})`;
  const path = join(map(take(trace.path, SHOWN_STEPS), writePathStep), " ← ");
  const isCut = trace.path.length > SHOWN_STEPS;
  const moreMark = isCut ? ` ${configuration.pathMore}` : "";
  const boat = `${nameOf(pickedNode.element)} (${sideName(names, pickedNode)})`;
  const chainText = fill(configuration.chainLine, { boat, kind: configuration.kinds[trace.kind] });
  return (
    <p {...SCHROEDER_BERNSTEIN_CHAINS_READOUT.goldStep}>
      <RichMathText text={chainText} />
      <span className={schroederBernstein.why()}>
        {fill(configuration.pathLine, { path })}
        {moreMark}
      </span>
    </p>
  );
}

const isNotSeen = ({ isSeen }: IsNotSeenInput) => !isSeen;

/** The picked boat's chain (back to its start), the berthing h boat by boat, and the check that h fills each berth once. */
export function SchroederBernsteinChainsReadout({
  configuration,
  names,
  pickedNode,
  trace,
  bijection,
  back,
}: SchroederBernsteinChainsReadoutProps) {
  const fromBeyond = filter(back, isNotSeen);

  const chainBody =
    pickedNode && trace ? (
      <PickedChain configuration={configuration} names={names} pickedNode={pickedNode} trace={trace} />
    ) : (
      <RichLine className={schroederBernstein.step()} text={configuration.pickHint} />
    );
  const renderMatchItem = ({ isBackwardLink, firstElement, secondElement }: RenderMatchItemInput) => {
    const matchClassName = schroederBernstein.heightItem({
      via: isBackwardLink ? "g" : "f",
      picked: pickedNode?.side === "ternate" && sameElement(pickedNode.element, firstElement),
    });
    const matchText = fill(isBackwardLink ? configuration.viaBackward : configuration.viaForward, {
      a: texOf(firstElement),
      b: texOf(secondElement),
    });
    return (
      <span key={nameOf(firstElement)} className={matchClassName}>
        <RichMathText text={matchText} />
      </span>
    );
  };
  const matchItems = map(bijection, renderMatchItem);
  const writeBerthSource = ({ secondElement, firstElement }: WriteBerthSourceInput) =>
    `${nameOf(secondElement)} ← ${nameOf(firstElement)}`;
  const beyondList = join(map(fromBeyond, writeBerthSource), ", ");
  const beyondNote = !isEmpty(fromBeyond) ? (
    <span className={schroederBernstein.why()}>
      <RichMathText text={fill(configuration.checkBeyond, { list: beyondList })} />
    </span>
  ) : null;
  return (
    <div className={schroederBernstein.panel()}>
      {chainBody}

      <RichLine className={schroederBernstein.note()} text={configuration.ruleLine} />
      <div>
        <span {...SCHROEDER_BERNSTEIN_CHAINS_READOUT.matchTitle}>
          <RichMathText text={configuration.berthingTitle} />
        </span>
        <div {...SCHROEDER_BERNSTEIN_CHAINS_READOUT.matchList}>{matchItems}</div>
      </div>
      <p {...SCHROEDER_BERNSTEIN_CHAINS_READOUT.okVerdict}>
        <RichMathText text={fill(configuration.checkLine, { count: back.length })} />
        {beyondNote}
      </p>
      <RichLine className={schroederBernstein.note()} text={configuration.caveat} />
    </div>
  );
}
