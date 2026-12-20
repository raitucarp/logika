"use client";

import React from "react";
import { map } from "lodash-es";
import type { InverseBenchConfiguration, InverseChecksCopy, InverseMember } from "@/data/schema/inverses-lab";
import { surface } from "@/components/ui/recipes";
import { BenchPresets, BuildButtons, ChoiceNote, FallbackPanel } from "./InverseBenchControls";
import { ArrowBoard, ExistenceLines, FunctionTex } from "./InverseBenchViews";
import { InverseChecksPanel } from "./InverseChecksPanel";
import { LabHeading } from "./LabHeading";
import { existLines } from "./inverse-lines";
import { judgePair } from "./inverse-math";
import { crowded, unreached } from "./inverse-map";
import { nameOf } from "./inverse-math-text";
import { useInverseBench } from "./use-inverse-bench";
import { prop } from "./PropertiesLabs.styles";

const CARD_CLASS_NAME = surface({ padding: "lg", className: "space-y-5" });
const HEADING_TONE = "secondary";

interface InverseBenchCardProps {
  readonly configuration: InverseBenchConfiguration;
  readonly checks: InverseChecksCopy;
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
  readonly sets: { domain: string; codomain: string };
}

/** Lab 1: f is given; draw g backwards and watch both round trips, g ∘ f and f ∘ g, come home or not. */
export function InverseBenchCard({ configuration, checks, signs, spellings, sets }: InverseBenchCardProps) {
  const bench = useInverseBench(configuration.presets);
  const { state, map: otherMap } = bench;
  const { eyebrow, title, hint, functionTex, choiceNote } = configuration;
  const pools = { signs, spellings };
  const report = judgePair(otherMap, state.backward);
  const exist = existLines(otherMap, checks, pools);
  const { hasLeft, hasRight } = exist;
  const gaps = unreached(otherMap);
  const clashes = crowded(otherMap);
  const namesOf = (ids: string[]) => {
    const nameOfId = (id: string) => nameOf(spellings, id);
    return map(ids, nameOfId).join(", ");
  };
  const isFallbackShown = hasLeft && gaps.length > 0;
  const isChoiceShown = hasRight && clashes.length > 0;

  return (
    <section className={CARD_CLASS_NAME}>
      <LabHeading tone={HEADING_TONE} eyebrow={eyebrow} title={title} hint={hint} />
      <BenchPresets configuration={configuration} bench={bench} />
      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <ArrowBoard configuration={configuration} bench={bench} report={report} gaps={gaps} {...pools} />
          <BuildButtons configuration={configuration} bench={bench} hasLeft={hasLeft} hasRight={hasRight} />
          <FallbackPanel
            configuration={configuration}
            bench={bench}
            isShown={isFallbackShown}
            gapNames={namesOf(gaps)}
          />
          <ChoiceNote isShown={isChoiceShown} noteTemplate={choiceNote} clashNames={namesOf(clashes)} />
        </div>
        <div className={prop.panel()}>
          <FunctionTex functionTex={functionTex} inverseMap={otherMap} sets={sets} {...pools} />
          <ExistenceLines existLabel={checks.existLabel} exist={exist} />
          <InverseChecksPanel report={report} copy={checks} {...pools} />
        </div>
      </div>
    </section>
  );
}
