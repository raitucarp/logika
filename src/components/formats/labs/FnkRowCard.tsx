"use client";

import React, { useMemo, useState } from "react";
import { map, range, take } from "lodash-es";
import { match, P } from "ts-pattern";
import type { FnkMember, FnkRowConfig, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnkSamanRow3D } from "./FnkSamanRow3D";
import { FnkLampPanel } from "./FnkLampPanel";
import { classify, fill, nameOf, nextMat, roundRobin, setTex, type Assignment } from "./fnk-kind-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkRowCardProps {
  config: FnkRowConfig;
  dancers: FnkMember[];
  mats: FnkMember[];
  verdictCopy: FnkVerdictCopy;
  sets: { domain: string; codomain: string };
}

interface RowState {
  a: number;
  b: number;
  f: Assignment;
  moved: string | null;
}

const ids = (members: FnkMember[]) => map(members, "id");
const fresh = (a: number, b: number, dancers: FnkMember[], mats: FnkMember[]): RowState => ({
  a,
  b,
  f: roundRobin(ids(take(dancers, a)), ids(take(mats, b))),
  moved: null,
});

/** Lab 3: choose |A| and |B|, watch the dancers walk to their mats in 3D, and try to beat the counting. */
export function FnkRowCard({ config, dancers, mats, verdictCopy, sets }: FnkRowCardProps) {
  const [state, setState] = useState<RowState>(() => fresh(config.startDancers, config.startMats, dancers, mats));
  const shownDancers = useMemo(() => take(dancers, state.a), [dancers, state.a]);
  const shownMats = useMemo(() => take(mats, state.b), [mats, state.b]);
  const verdict = useMemo(() => classify(ids(shownDancers), ids(shownMats), state.f), [shownDancers, shownMats, state.f]);
  const view = useMemo(() => ({ f: state.f, verdict }), [state.f, verdict]);
  const sizes = range(config.minSize, config.maxSize + 1);
  const slots = { a: state.a, b: state.b };
  const compare = match(state.a - state.b)
    .with(0, () => fill(config.equalNote, slots))
    .with(P.number.positive(), () => fill(config.moreNote, slots))
    .otherwise(() => fill(config.fewerNote, slots));
  const tag = state.moved
    ? fill(config.movedTemplate, { name: nameOf(dancers, state.moved), mat: nameOf(mats, state.f[state.moved]) })
    : null;

  const move = (id: string) => setState((s) => ({ ...s, f: nextMat(ids(take(mats, s.b)), s.f, id), moved: id }));
  const sizeRow = (label: string, value: number, onPick: (n: number) => void) => (
    <div className={prop.row({ tight: true })}>
      <span className={lab.label()}>{label}</span>
      {map(sizes, (n) => (
        <button key={n} type="button" onClick={() => onPick(n)} className={lab.toggle({ active: n === value, shape: "circle" })}>{n}</button>
      ))}
    </div>
  );

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        {sizeRow(config.dancersLabel, state.a, (n) => setState(fresh(n, state.b, dancers, mats)))}
        {sizeRow(config.matsLabel, state.b, (n) => setState(fresh(state.a, n, dancers, mats)))}
        <button type="button" onClick={() => setState(fresh(state.a, state.b, dancers, mats))} className={lab.toggle({ shape: "pill", outlined: true })}>
          {config.resetLabel}
        </button>
      </div>

      <FnkSamanRow3D dancers={shownDancers} mats={shownMats} view={view} hint={config.stageHint} tag={tag} onPick={move} />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <p className={prop.note()}><RichMathText text={compare} /></p>
          <div className={fnk.texBox()}>
            <div><MathTex tex={`${sets.domain} = ${setTex(ids(shownDancers))},\\quad ${sets.codomain} = ${setTex(ids(shownMats))}`} /></div>
            <div><MathTex tex={map(shownDancers, (d) => `f(${d.id}) = ${state.f[d.id]}`).join(",\\; ")} /></div>
          </div>
        </div>
        <FnkLampPanel verdict={verdict} copy={verdictCopy} dancers={dancers} mats={mats} />
      </div>
    </section>
  );
}
