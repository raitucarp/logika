"use client";

import React, { useMemo } from "react";
import { Anchor, Sailboat } from "lucide-react";
import { filter, isEmpty, join, map } from "lodash-es";
import type { SbnNames, SbnStraitConfig } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { SbnStrait3D } from "./SbnStrait3D";
import { fill } from "./inv-math";
import { berthsIn } from "./sbn-plan";
import { listOf } from "./sbn-presets";
import { useSbnStrait } from "./use-sbn-strait";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";

/**
 * Lab 3 · the strait in 3D: Ternate's kora-kora cross to Tidore's berths by f while Tidore's cross to Ternate's
 * by g; buoys mark the berths nobody takes, faint boats the berths taken from beyond the view, and Om Yusuf's
 * star shines once both fleets lie moored one-to-one.
 */
export function SbnStrait3DCard({ config, names }: { readonly config: SbnStraitConfig; readonly names: SbnNames }) {
  const st = useSbnStrait(config, names);
  const words = useMemo(
    () => ({ ternate: config.stageTernate, tidore: config.stageTidore, yusuf: config.stageYusuf, more: config.stageMore }),
    [config.stageTernate, config.stageTidore, config.stageYusuf, config.stageMore]
  );
  const empty = (list: ReturnType<typeof berthsIn>) => (isEmpty(list) ? config.noneMark : listOf(list));
  const beyond = filter(st.layout.boats, ({ target }) => target.isBeyond);

  const routeButtons = map(names.routes, ({ id, label }) => {
    const chooseThisRoute = () => st.chooseRoute(id);
    return (
      <button key={id} type="button" onClick={chooseThisRoute} className={lab.toggle({ active: id === st.route?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const routeNote = st.route ? <p className={sbn.note()}><RichMathText text={st.route.note} /></p> : null;
  const idleLine = !st.hasSailed ? <p className={sbn.step()}><RichMathText text={config.idleLine} /></p> : null;
  const beyondNote = !isEmpty(beyond) ? (
    <span className={sbn.why()}>
      <RichMathText text={fill(config.beyondLine, { list: join(map(beyond, ({ name, target }) => `${name} → ${target.name}`), ", ") })} />
    </span>
  ) : null;
  const sailedLine = st.hasSailed ? (
    <p className={sbn.step({ tone: "gold" })}>
      <RichMathText text={fill(config.sailedLine, { ternate: empty(berthsIn(st.gView, "empty")), tidore: empty(berthsIn(st.fView, "empty")) })} />
      {beyondNote}
    </p>
  ) : null;
  const starLine = st.hasSailed ? <p className={sbn.verdict({ ok: true })}><RichMathText text={config.starLine} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={sbn.row()}>
        <span className={lab.label()}>{config.routesLabel}</span>
        {routeButtons}
      </div>
      <div className={sbn.row()}>
        <button type="button" onClick={st.sail} disabled={st.hasSailed} className={lab.toggle({ active: !st.hasSailed })}>
          <Sailboat className="mr-1 inline h-3.5 w-3.5" />{config.sailLabel}
        </button>
        <button type="button" onClick={st.home} disabled={!st.hasSailed} className={lab.toggle({ outlined: true })}>
          <Anchor className="mr-1 inline h-3.5 w-3.5" />{config.homeLabel}
        </button>
      </div>

      <SbnStrait3D layout={st.layout} states={st.states} words={words} view={st.view} hint={config.stageHint} tag={st.tag} onPick={st.pick} />

      <div className={sbn.legend()}>
        <span className={sbn.legendItem()}><span className={sbn.swatch({ kind: "startTernate" })} />{config.legendTernate}</span>
        <span className={sbn.legendItem()}><span className={sbn.swatch({ kind: "startTidore" })} />{config.legendTidore}</span>
        <span className={sbn.legendItem()}><span className={sbn.swatch({ kind: "empty" })} />{config.legendEmpty}</span>
        <span className={sbn.legendItem()}><span className={sbn.swatch({ kind: "endless" })} />{config.legendBeyond}</span>
      </div>

      <div className={sbn.panel()}>
        {routeNote}
        {idleLine}
        {sailedLine}
        {starLine}
      </div>
    </section>
  );
}
