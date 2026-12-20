"use client";

import React, { useMemo } from "react";
import { map } from "lodash-es";
import type { SbnChainsConfig, SbnNames } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { SbnChainsMap, nodeKey } from "./SbnChainsMap";
import { SbnChainsReadout } from "./SbnChainsReadout";
import { forward, type SbnChainKind } from "./sbn-chains";
import { fill } from "./inv-math";
import { useSbnChains } from "./use-sbn-chains";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";

const KINDS: SbnChainKind[] = ["startTernate", "startTidore", "cycle", "endless"];
/** Boats lit ahead of the picked one along its chain. */
const AHEAD = 4;

interface ChainsHeadProps {
  readonly config: SbnChainsConfig;
}

/** The title of the lab and the colouring of the chains. */
function ChainsHead({ config }: ChainsHeadProps) {
  return (
    <div>
      <div className={lab.headerRow()}>
        <span className={LAB_EYEBROWS.gold}>{config.eyebrow}</span>
        <span className={sbn.beyond()}>{config.beyondTag}</span>
      </div>
      <h2 className={lab.title()}>
        <RichMathText text={config.title} />
      </h2>
      <RichLine className={LAB_LOOKS.hint} text={config.hint} />
    </div>
  );
}

/**
 * Lab 2 (optional, beyond the source) · "jalur bolak-balik": each boat's chain followed back across the strait
 * starts at Ternate, starts at Tidore, cycles, or goes back forever; h sends a boat by g backwards when its chain
 * starts at Tidore and by f otherwise, and h fills every Tidore berth exactly once.
 */
export function SbnChainsCard({ config, names }: { readonly config: SbnChainsConfig; readonly names: SbnNames }) {
  const ch = useSbnChains(config, names);
  const { pair, pickedNode, trace } = ch;
  const lit = useMemo(
    () => (pickedNode && trace ? map([...trace.path, ...forward(ch.link, pickedNode, AHEAD)], nodeKey) : []),
    [pickedNode, trace, ch.link],
  );

  const routeButtons = map(names.routes, ({ id, label }) => {
    const chooseThisRoute = () => ch.chooseRoute(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisRoute} className={lab.toggle({ active: id === ch.route?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const routeNote = ch.route ? <RichLine className={sbn.note()} text={ch.route.note} /> : null;
  const legendItems = map(KINDS, (k) => (
    <LegendItem key={k} className={sbn.legendItem()} swatch={sbn.swatch({ kind: k })} label={config.kinds[k]} />
  ));
  const mapCaptions = {
    ternate: <RichMathText text={fill(config.rowCaption, { name: names.ternate, set: pair.ternateTex })} />,
    tidore: <RichMathText text={fill(config.rowCaption, { name: names.tidore, set: pair.tidoreTex })} />,
  };
  return (
    <section className={LAB_LOOKS.card}>
      <ChainsHead config={config} />

      <LabelledRow className={sbn.row()} label={config.routesLabel}>
        {routeButtons}
      </LabelledRow>
      {routeNote}

      <div className={sbn.legend()}>{legendItems}</div>

      <div className={sbn.layout()}>
        <SbnChainsMap
          pair={pair}
          link={ch.link}
          boats={ch.boats}
          kinds={ch.kinds}
          lit={lit}
          picked={ch.picked}
          captions={mapCaptions}
          moreMark={names.moreMark}
          onPick={ch.pick}
        />
        <SbnChainsReadout config={config} names={names} pickedNode={pickedNode} trace={trace} h={ch.h} back={ch.back} />
      </div>
    </section>
  );
}
