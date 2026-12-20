"use client";

import React from "react";
import { join, map } from "lodash-es";
import type { ChnPropertyConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { KindVerdict } from "./fnk-kind-math";
import { fill } from "./fnk-kind-math";
import type { ChainKinds, CollisionWitness, MissWitness } from "./chn-property-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { chn } from "./ChainLabs.styles";

interface ChnKindBoardProps {
  readonly config: ChnPropertyConfig;
  readonly kinds: ChainKinds;
  readonly collision: CollisionWitness | null;
  readonly miss: MissWitness | null;
}

/** Why g ∘ f is (or is not) injective and surjective, naming the members that show it. */
export function witnessLines(config: ChnPropertyConfig, collision: CollisionWitness | null, miss: MissWitness | null) {
  const injective =
    collision === null
      ? config.injectiveHolds
      : fill(collision.isAtF ? config.injectiveBreakAtF : config.injectiveBreakAtG, {
          x: collision.x,
          x2: collision.x2,
          y: collision.y,
          y2: collision.y2,
          z: collision.z,
        });
  const surjective =
    miss === null
      ? config.surjectiveHolds
      : fill(miss.ys.length === 0 ? config.surjectiveBreakAtG : config.surjectiveBreakAtF, { z: miss.z, ys: join(miss.ys, ", ") });
  return { injective, surjective };
}

/** Nine lamps: f, g and g ∘ f against injective, surjective and bijective, with the witnesses for g ∘ f. */
export function ChnKindBoard({ config, kinds, collision, miss }: ChnKindBoardProps) {
  const rows: { key: keyof ChainKinds; head: string; v: KindVerdict }[] = [
    { key: "f", head: config.fRow, v: kinds.f },
    { key: "g", head: config.gRow, v: kinds.g },
    { key: "gf", head: config.gfRow, v: kinds.gf },
  ];
  const lamp = (isLit: boolean, key: string) => {
    const lampTag = isLit ? config.holdsTag : config.breaksTag;
    return (
      <span key={key} className={chn.lamp({ lit: isLit })}>
        <span className={chn.bulb({ lit: isLit })} />
        {lampTag}
      </span>
    );
  };
  const lines = witnessLines(config, collision, miss);

  const kindHeads = map([config.injectiveName, config.surjectiveName, config.bijectiveName], (n) => (
    <span key={n} className={chn.boardHead()}>
      {n}
    </span>
  ));
  const kindRows = map(rows, ({ key, head, v }) => {
    const boardHeadClassName = chn.boardRow({ main: key === "gf" });
    return (
      <React.Fragment key={key}>
        <span className={boardHeadClassName}>
          <RichMathText text={head} />
        </span>
        {lamp(v.isInjective, `${key}-i`)}
        {lamp(v.isSurjective, `${key}-s`)}
        {lamp(v.isBijective, `${key}-b`)}
      </React.Fragment>
    );
  });
  const collisionClassName = chn.verdict({ tone: collision === null ? "ok" : "bad" });
  const missClassName = chn.verdict({ tone: miss === null ? "ok" : "bad" });
  return (
    <LabelledRow className={LAB_STACKS.wide} label={config.lampsLabel} labelClassName={LAB_LOOKS.capsLabel}>
      <div className={chn.board()} aria-live={POLITE_UPDATES}>
        <span />
        {kindHeads}
        {kindRows}
      </div>
      <span className={LAB_LOOKS.capsLabel}>
        <RichMathText text={config.witnessLabel} />
      </span>
      <RichLine className={collisionClassName} text={lines.injective} />
      <RichLine className={missClassName} text={lines.surjective} />
    </LabelledRow>
  );
}
