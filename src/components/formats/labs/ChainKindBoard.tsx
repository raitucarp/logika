"use client";

import React from "react";
import { join, map } from "lodash-es";
import type { ChainPropertyConfiguration } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { KindVerdict } from "./function-kind-kind-math";
import { fill } from "./function-kind-kind-math";
import type { ChainKinds, CollisionWitness, MissWitness } from "./chain-property-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { otherChain } from "./ChainLabs.styles";

interface RenderKindRowInput {
  key: keyof ChainKinds;
  head: string;
  verdict: KindVerdict;
}

interface ChainKindBoardProps {
  readonly configuration: ChainPropertyConfiguration;
  readonly kinds: ChainKinds;
  readonly collision: CollisionWitness | null;
  readonly miss: MissWitness | null;
}

/** Why g ∘ f is (or is not) injective and surjective, naming the members that show it. */
export function witnessLines(
  configuration: ChainPropertyConfiguration,
  collision: CollisionWitness | null,
  miss: MissWitness | null
) {
  const injective =
    collision === null
      ? configuration.injectiveHolds
      : fill(collision.isMergedByFirst ? configuration.injectiveBreakAtFirst : configuration.injectiveBreakAtSecond, {
          x: collision.x,
          x2: collision.x2,
          y: collision.y,
          y2: collision.y2,
          z: collision.z,
        });
  const surjective =
    miss === null
      ? configuration.surjectiveHolds
      : fill(miss.yValues.length === 0 ? configuration.surjectiveBreakAtSecond : configuration.surjectiveBreakAtFirst, {
          z: miss.z,
          ys: join(miss.yValues, ", "),
        });
  return { injective, surjective };
}

const renderKindHead = (kindName: string) => (
  <span key={kindName} className={otherChain.boardHead()}>
    {kindName}
  </span>
);

/** Nine lamps: f, g and g ∘ f against injective, surjective and bijective, with the witnesses for g ∘ f. */
export function ChainKindBoard({ configuration, kinds, collision, miss }: ChainKindBoardProps) {
  const rows: { key: keyof ChainKinds; head: string; verdict: KindVerdict }[] = [
    { key: "firstVerdict", head: configuration.firstFunctionRow, verdict: kinds.firstVerdict },
    { key: "secondVerdict", head: configuration.secondFunctionRow, verdict: kinds.secondVerdict },
    { key: "compositeVerdict", head: configuration.compositeRow, verdict: kinds.compositeVerdict },
  ];
  const lamp = (isLit: boolean, key: string) => {
    const lampTag = isLit ? configuration.holdsTag : configuration.breaksTag;
    return (
      <span key={key} className={otherChain.lamp({ lit: isLit })}>
        <span className={otherChain.bulb({ lit: isLit })} />
        {lampTag}
      </span>
    );
  };
  const lines = witnessLines(configuration, collision, miss);

  const kindHeads = map(
    [configuration.injectiveName, configuration.surjectiveName, configuration.bijectiveName],
    renderKindHead
  );
  const renderKindRow = ({ key, head, verdict }: RenderKindRowInput) => {
    const boardHeadClassName = otherChain.boardRow({ main: key === "compositeVerdict" });
    return (
      <React.Fragment key={key}>
        <span className={boardHeadClassName}>
          <RichMathText text={head} />
        </span>
        {lamp(verdict.isInjective, `${key}-i`)}
        {lamp(verdict.isSurjective, `${key}-s`)}
        {lamp(verdict.isBijective, `${key}-b`)}
      </React.Fragment>
    );
  };
  const kindRows = map(rows, renderKindRow);
  const collisionClassName = otherChain.verdict({ tone: collision === null ? "ok" : "bad" });
  const missClassName = otherChain.verdict({ tone: miss === null ? "ok" : "bad" });
  return (
    <LabelledRow className={LAB_STACKS.wide} label={configuration.lampsLabel} labelClassName={LAB_LOOKS.capsLabel}>
      <div className={otherChain.board()} aria-live={POLITE_UPDATES}>
        <span />
        {kindHeads}
        {kindRows}
      </div>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={configuration.witnessLabel} />
      </span>
      <RichLine className={collisionClassName} text={lines.injective} />
      <RichLine className={missClassName} text={lines.surjective} />
    </LabelledRow>
  );
}
