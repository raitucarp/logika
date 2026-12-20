"use client";

import React, { useMemo } from "react";
import { Anchor, Sailboat } from "lucide-react";
import { filter, isEmpty, join, map } from "lodash-es";
import type { SbnNames, SbnStraitConfig } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { SbnStrait3D } from "./SbnStrait3D";
import { fill } from "./inv-math";
import { berthsIn } from "./sbn-plan";
import { listOf } from "./sbn-presets";
import { useSbnStrait } from "./use-sbn-strait";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";

const SBN_STRAIT3_D_CARD = {
  goldStep: { className: sbn.step({ tone: "gold" }) },
  okVerdict: { className: sbn.verdict({ ok: true }) },
  startTernateSwatch: { className: sbn.swatch({ kind: "startTernate" }) },
  startTidoreSwatch: { className: sbn.swatch({ kind: "startTidore" }) },
  emptySwatch: { className: sbn.swatch({ kind: "empty" }) },
  endlessSwatch: { className: sbn.swatch({ kind: "endless" }) },
} as const;

interface SailButtonsProps {
  readonly config: SbnStraitConfig;
  readonly st: ReturnType<typeof useSbnStrait>;
}

/** Let the boats cross, or call them home. */
function SailButtons({ config, st }: SailButtonsProps) {
  return (
    <div className={sbn.row()}>
      <LabAction
        icon={Sailboat}
        label={config.sailLabel}
        onClick={st.sail}
        disabled={st.hasSailed}
        className={lab.toggle({ active: !st.hasSailed })}
      />
      <LabAction icon={Anchor} label={config.homeLabel} onClick={st.home} disabled={!st.hasSailed} />
    </div>
  );
}

/**
 * Lab 3 · the strait in 3D: Ternate's kora-kora cross to Tidore's berths by f while Tidore's cross to Ternate's
 * by g; buoys mark the berths nobody takes, faint boats the berths taken from beyond the view, and Om Yusuf's
 * star shines once both fleets lie moored one-to-one.
 */
export function SbnStrait3DCard({ config, names }: { readonly config: SbnStraitConfig; readonly names: SbnNames }) {
  const st = useSbnStrait(config, names);
  const words = useMemo(
    () => ({ ternate: config.stageTernate, tidore: config.stageTidore, yusuf: config.stageYusuf, more: config.stageMore }),
    [config.stageTernate, config.stageTidore, config.stageYusuf, config.stageMore],
  );
  const empty = (list: ReturnType<typeof berthsIn>) => (isEmpty(list) ? config.noneMark : listOf(list));
  const beyond = filter(st.layout.boats, ({ target }) => target.isBeyond);

  const routeButtons = map(names.routes, ({ id, label }) => {
    const chooseThisRoute = () => st.chooseRoute(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisRoute} className={lab.toggle({ active: id === st.route?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const routeNote = st.route ? <RichLine className={sbn.note()} text={st.route.note} /> : null;
  const idleLine = !st.hasSailed ? <RichLine className={sbn.step()} text={config.idleLine} /> : null;
  const beyondList = join(
    map(beyond, ({ name, target }) => `${name} → ${target.name}`),
    ", ",
  );
  const beyondNote = !isEmpty(beyond) ? (
    <span className={sbn.why()}>
      <RichMathText text={fill(config.beyondLine, { list: beyondList })} />
    </span>
  ) : null;
  const sailedText = fill(config.sailedLine, { ternate: empty(berthsIn(st.gView, "empty")), tidore: empty(berthsIn(st.fView, "empty")) });
  const sailedLine = st.hasSailed ? (
    <p {...SBN_STRAIT3_D_CARD.goldStep}>
      <RichMathText text={sailedText} />
      {beyondNote}
    </p>
  ) : null;
  const starLine = st.hasSailed ? <RichLine className={SBN_STRAIT3_D_CARD.okVerdict.className} text={config.starLine} /> : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={sbn.row()} label={config.routesLabel}>
        {routeButtons}
      </LabelledRow>
      <SailButtons config={config} st={st} />

      <SbnStrait3D
        layout={st.layout}
        states={st.states}
        words={words}
        view={st.view}
        hint={config.stageHint}
        tag={st.tag}
        onPick={st.pick}
      />

      <div className={sbn.legend()}>
        <LegendItem className={sbn.legendItem()} swatch={SBN_STRAIT3_D_CARD.startTernateSwatch.className} label={config.legendTernate} />
        <LegendItem className={sbn.legendItem()} swatch={SBN_STRAIT3_D_CARD.startTidoreSwatch.className} label={config.legendTidore} />
        <LegendItem className={sbn.legendItem()} swatch={SBN_STRAIT3_D_CARD.emptySwatch.className} label={config.legendEmpty} />
        <LegendItem className={sbn.legendItem()} swatch={SBN_STRAIT3_D_CARD.endlessSwatch.className} label={config.legendBeyond} />
      </div>

      <div className={sbn.panel()}>
        {routeNote}
        {idleLine}
        {sailedLine}
        {starLine}
      </div>
    </LabCard>
  );
}
