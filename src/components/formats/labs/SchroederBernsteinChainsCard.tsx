"use client";

import React, { useMemo } from "react";
import { map } from "lodash-es";
import type {
  SchroederBernsteinChainsConfiguration,
  SchroederBernsteinNames,
  SchroederBernsteinRoute,
} from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { SchroederBernsteinChainsMap, nodeKey } from "./SchroederBernsteinChainsMap";
import { SchroederBernsteinChainsReadout } from "./SchroederBernsteinChainsReadout";
import { forward, type SchroederBernsteinChainKind } from "./schroeder-bernstein-chains";
import { fill } from "./inverse-math-text";
import { useSchroederBernsteinChains } from "./use-schroeder-bernstein-chains";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { schroederBernstein } from "./SchroderLabs.styles";

const KINDS: SchroederBernsteinChainKind[] = ["startTernate", "startTidore", "cycle", "endless"];
/** Boats lit ahead of the picked one along its chain. */
const AHEAD = 4;

interface ChainsHeadProps {
  readonly configuration: SchroederBernsteinChainsConfiguration;
}

/** The title of the lab and the colouring of the chains. */
function ChainsHead({ configuration }: ChainsHeadProps) {
  return (
    <div>
      <div className={lab.headerRow()}>
        <span className={LAB_EYEBROWS.gold}>{configuration.eyebrow}</span>
        <span className={schroederBernstein.beyond()}>{configuration.beyondTag}</span>
      </div>
      <h2 className={lab.title()}>
        <RichMathText text={configuration.title} />
      </h2>
      <RichLine className={LAB_LOOKS.hint} text={configuration.hint} />
    </div>
  );
}

interface SchroederBernsteinChainsCardProps {
  readonly configuration: SchroederBernsteinChainsConfiguration;
  readonly names: SchroederBernsteinNames;
}

/**
 * Lab 2 (optional, beyond the source) · "jalur bolak-balik": each boat's chain followed back across the strait
 * starts at Ternate, starts at Tidore, cycles, or goes back forever; h sends a boat by g backwards when its chain
 * starts at Tidore and by f otherwise, and h fills every Tidore berth exactly once.
 */
export function SchroederBernsteinChainsCard({ configuration, names }: SchroederBernsteinChainsCardProps) {
  const cellHeight = useSchroederBernsteinChains(configuration, names);
  const { pair, pickedNode, trace } = cellHeight;
  const lit = useMemo(
    () => (pickedNode && trace ? map([...trace.path, ...forward(cellHeight.link, pickedNode, AHEAD)], nodeKey) : []),
    [pickedNode, trace, cellHeight.link]
  );
  const renderRouteButton = ({ id, label }: SchroederBernsteinRoute) => {
    const chooseThisRoute = () => cellHeight.chooseRoute(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisRoute}
        className={lab.toggle({ active: id === cellHeight.route?.id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const routeButtons = map(names.routes, renderRouteButton);
  const routeNote = cellHeight.route ? (
    <RichLine className={schroederBernstein.note()} text={cellHeight.route.note} />
  ) : null;
  const renderLegendItem = (kind: SchroederBernsteinChainKind) => (
    <LegendItem
      key={kind}
      className={schroederBernstein.legendItem()}
      swatch={schroederBernstein.swatch({ kind })}
      label={configuration.kinds[kind]}
    />
  );
  const legendItems = map(KINDS, renderLegendItem);
  const mapCaptions = {
    ternate: <RichMathText text={fill(configuration.rowCaption, { name: names.ternate, set: pair.ternateTex })} />,
    tidore: <RichMathText text={fill(configuration.rowCaption, { name: names.tidore, set: pair.tidoreTex })} />,
  };
  return (
    <section className={LAB_LOOKS.card}>
      <ChainsHead configuration={configuration} />

      <LabelledRow className={schroederBernstein.row()} label={configuration.routesLabel}>
        {routeButtons}
      </LabelledRow>
      {routeNote}

      <div className={schroederBernstein.legend()}>{legendItems}</div>

      <div className={schroederBernstein.layout()}>
        <SchroederBernsteinChainsMap
          pair={pair}
          link={cellHeight.link}
          boats={cellHeight.boats}
          kinds={cellHeight.kinds}
          lit={lit}
          picked={cellHeight.picked}
          captions={mapCaptions}
          moreMark={names.moreMark}
          onPick={cellHeight.pick}
        />
        <SchroederBernsteinChainsReadout
          configuration={configuration}
          names={names}
          pickedNode={pickedNode}
          trace={trace}
          bijection={cellHeight.berthings}
          back={cellHeight.back}
        />
      </div>
    </section>
  );
}
