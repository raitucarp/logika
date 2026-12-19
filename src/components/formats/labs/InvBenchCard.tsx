"use client";

import React from "react";
import { map } from "lodash-es";
import type { InvBenchConfig, InvChecksCopy, InvMember } from "@/data/schema/inverses-lab";
import { surface } from "@/components/ui/recipes";
import { BenchPresets, BuildButtons, ChoiceNote, FallbackPanel } from "./InvBenchControls";
import { ArrowBoard, ExistenceLines, FunctionTex } from "./InvBenchViews";
import { InvChecksPanel } from "./InvChecksPanel";
import { LabHeading } from "./LabHeading";
import { existLines } from "./inv-lines";
import { crowded, judgePair, nameOf, unreached } from "./inv-math";
import { useInvBench } from "./use-inv-bench";
import { prop } from "./PropertiesLabs.styles";

const CARD_CLASS_NAME = surface({ padding: "lg", className: "space-y-5" });
const HEADING_TONE = "secondary";

interface InvBenchCardProps {
  readonly config: InvBenchConfig;
  readonly checks: InvChecksCopy;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
  readonly sets: { domain: string; codomain: string };
}

/** Lab 1: f is given; draw g backwards and watch both round trips, g ∘ f and f ∘ g, come home or not. */
export function InvBenchCard({ config, checks, signs, spellings, sets }: InvBenchCardProps) {
  const bench = useInvBench(config.presets);
  const { state, m } = bench;
  const { eyebrow, title, hint, functionTex, choiceNote } = config;
  const pools = { signs, spellings };
  const report = judgePair(m, state.g);
  const exist = existLines(m, checks, pools);
  const { hasLeft, hasRight } = exist;
  const gaps = unreached(m);
  const clashes = crowded(m);
  const namesOf = (ids: string[]) => map(ids, (id) => nameOf(spellings, id)).join(", ");
  const isFallbackShown = hasLeft && gaps.length > 0;
  const isChoiceShown = hasRight && clashes.length > 0;

  return (
    <section className={CARD_CLASS_NAME}>
      <LabHeading tone={HEADING_TONE} eyebrow={eyebrow} title={title} hint={hint} />
      <BenchPresets config={config} bench={bench} />
      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <ArrowBoard config={config} bench={bench} report={report} gaps={gaps} {...pools} />
          <BuildButtons config={config} bench={bench} hasLeft={hasLeft} hasRight={hasRight} />
          <FallbackPanel config={config} bench={bench} isShown={isFallbackShown} gapNames={namesOf(gaps)} />
          <ChoiceNote isShown={isChoiceShown} noteTemplate={choiceNote} clashNames={namesOf(clashes)} />
        </div>
        <div className={prop.panel()}>
          <FunctionTex functionTex={functionTex} m={m} sets={sets} {...pools} />
          <ExistenceLines existLabel={checks.existLabel} exist={exist} />
          <InvChecksPanel report={report} copy={checks} {...pools} />
        </div>
      </div>
    </section>
  );
}
