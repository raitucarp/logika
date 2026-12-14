"use client";

import React from "react";
import { join, map } from "lodash-es";
import type { ChnPropertyConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import type { KindVerdict } from "./fnk-kind-math";
import { fill } from "./fnk-kind-math";
import type { ChainKinds, CollisionWitness, MissWitness } from "./chn-property-math";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnKindBoardProps {
  config: ChnPropertyConfig;
  kinds: ChainKinds;
  collision: CollisionWitness | null;
  miss: MissWitness | null;
}

/** Why g ∘ f is (or is not) injective and surjective, naming the members that show it. */
export function witnessLines(config: ChnPropertyConfig, collision: CollisionWitness | null, miss: MissWitness | null) {
  const injective = collision === null
    ? config.injectiveHolds
    : fill(collision.atF ? config.injectiveBreakAtF : config.injectiveBreakAtG, {
      x: collision.x, x2: collision.x2, y: collision.y, y2: collision.y2, z: collision.z,
    });
  const surjective = miss === null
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
  const lamp = (lit: boolean, key: string) => (
    <span key={key} className={chn.lamp({ lit })}>
      <span className={chn.bulb({ lit })} />
      {lit ? config.holdsTag : config.breaksTag}
    </span>
  );
  const lines = witnessLines(config, collision, miss);

  return (
    <div className="space-y-3">
      <span className={lab.label({ caps: true })}>{config.lampsLabel}</span>
      <div className={chn.board()} aria-live="polite">
        <span />
        {map([config.injectiveName, config.surjectiveName, config.bijectiveName], (n) => <span key={n} className={chn.boardHead()}>{n}</span>)}
        {map(rows, (r) => (
          <React.Fragment key={r.key}>
            <span className={chn.boardRow({ main: r.key === "gf" })}><RichMathText text={r.head} /></span>
            {lamp(r.v.injective, `${r.key}-i`)}
            {lamp(r.v.surjective, `${r.key}-s`)}
            {lamp(r.v.bijective, `${r.key}-b`)}
          </React.Fragment>
        ))}
      </div>
      <span className={lab.label({ caps: true })}><RichMathText text={config.witnessLabel} /></span>
      <p className={chn.verdict({ tone: collision === null ? "ok" : "bad" })}><RichMathText text={lines.injective} /></p>
      <p className={chn.verdict({ tone: miss === null ? "ok" : "bad" })}><RichMathText text={lines.surjective} /></p>
    </div>
  );
}
