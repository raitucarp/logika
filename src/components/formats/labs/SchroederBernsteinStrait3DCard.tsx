"use client";

import { useMemo } from "react";
import { filter, isEmpty, join, map } from "lodash-es";
import type {
  SchroederBernsteinNames,
  SchroederBernsteinStraitConfiguration,
  SchroederBernsteinRoute,
} from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LabLegend } from "./LabLegend";
import { RichLine } from "./RichLine";
import { SchroederBernsteinStrait3D } from "./SchroederBernsteinStrait3D";
import { fill } from "./inverse-math-text";
import { berthsIn } from "./schroeder-bernstein-plan";
import { listOf } from "./schroeder-bernstein-presets";
import { useSchroederBernsteinStrait } from "./use-schroeder-bernstein-strait";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { schroederBernstein } from "./SchroderLabs.styles";
import {
  checkBeyond,
  SailButtons,
  SCHROEDER_BERNSTEIN_STRAIT_3D_CARD,
  writeCrossing,
} from "./schroeder-bernstein-strait3d-card-parts";

interface SchroederBernsteinStrait3DCardProps {
  readonly configuration: SchroederBernsteinStraitConfiguration;
  readonly names: SchroederBernsteinNames;
}

/**
 * Lab 3 · the strait in 3D: Ternate's kora-kora cross to Tidore's berths by f while Tidore's cross to Ternate's
 * by g; buoys mark the berths nobody takes, faint boats the berths taken from beyond the view, and Om Yusuf's
 * star shines once both fleets lie moored one-to-one.
 */
export function SchroederBernsteinStrait3DCard({ configuration, names }: SchroederBernsteinStrait3DCardProps) {
  const state = useSchroederBernsteinStrait(configuration, names);
  const words = useMemo(
    () => ({
      ternate: configuration.stageTernate,
      tidore: configuration.stageTidore,
      yusuf: configuration.stageYusuf,
      more: configuration.stageMore,
    }),
    [configuration.stageTernate, configuration.stageTidore, configuration.stageYusuf, configuration.stageMore]
  );
  const empty = (list: ReturnType<typeof berthsIn>) => (isEmpty(list) ? configuration.noneMark : listOf(list));
  const beyond = filter(state.layout.boats, checkBeyond);
  const renderRouteButton = ({ id, label }: SchroederBernsteinRoute) => {
    const chooseThisRoute = () => state.chooseRoute(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisRoute}
        className={lab.toggle({ active: id === state.route?.id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const routeButtons = map(names.routes, renderRouteButton);
  const routeNote = state.route ? <RichLine className={schroederBernstein.note()} text={state.route.note} /> : null;
  const idleLine = !state.hasSailed ? (
    <RichLine className={schroederBernstein.step()} text={configuration.idleLine} />
  ) : null;
  const beyondList = join(map(beyond, writeCrossing), ", ");
  const beyondNote = !isEmpty(beyond) ? (
    <span className={schroederBernstein.why()}>
      <RichMathText text={fill(configuration.beyondLine, { list: beyondList })} />
    </span>
  ) : null;
  const sailedText = fill(configuration.sailedLine, {
    ternate: empty(berthsIn(state.backView, "empty")),
    tidore: empty(berthsIn(state.forthView, "empty")),
  });
  const sailedLine = state.hasSailed ? (
    <p {...SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.goldStep}>
      <RichMathText text={sailedText} />
      {beyondNote}
    </p>
  ) : null;
  const starLine = state.hasSailed ? (
    <RichLine className={SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.okVerdict.className} text={configuration.starLine} />
  ) : null;
  const legendEntries = [
    { swatch: SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.startTernateSwatch.className, label: configuration.legendTernate },
    { swatch: SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.startTidoreSwatch.className, label: configuration.legendTidore },
    { swatch: SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.emptySwatch.className, label: configuration.legendEmpty },
    { swatch: SCHROEDER_BERNSTEIN_STRAIT_3D_CARD.endlessSwatch.className, label: configuration.legendBeyond },
  ];
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={schroederBernstein.row()} label={configuration.routesLabel}>
        {routeButtons}
      </LabelledRow>
      <SailButtons configuration={configuration} strait={state} />

      <SchroederBernsteinStrait3D
        layout={state.layout}
        states={state.states}
        words={words}
        view={state.view}
        hint={configuration.stageHint}
        tag={state.tag}
        onPick={state.pick}
      />

      <LabLegend
        entries={legendEntries}
        className={schroederBernstein.legend()}
        itemClassName={schroederBernstein.legendItem()}
      />

      <div className={schroederBernstein.panel()}>
        {routeNote}
        {idleLine}
        {sailedLine}
        {starLine}
      </div>
    </LabCard>
  );
}
