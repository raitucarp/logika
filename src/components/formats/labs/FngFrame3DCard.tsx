"use client";

import React, { useMemo, useState } from "react";
import { Lightbulb, LightbulbOff } from "lucide-react";
import { find, fromPairs, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FngFrameConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FngFrame3D } from "./FngFrame3D";
import { checkFunctional, columnCounts, dotKey, fillSlots, toDots, toggleDot, type Dot } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngFrame3DCardProps {
  config: FngFrameConfig;
  domain: FngMember[];
  codomain: FngMember[];
}

const countTone = (n: number) =>
  match(n)
    .with(0, () => "none" as const)
    .with(1, () => "one" as const)
    .otherwise(() => "many" as const);

/** Lab 3 · the batik frame in 3D: wax dots by canting, then hold the cloth against the lamp to count each column. */
export function FngFrame3DCard({ config, domain, codomain }: FngFrame3DCardProps) {
  const [patternId, setPatternId] = useState(config.patterns[0]?.id ?? "");
  const [dots, setDots] = useState<Dot[]>(() => toDots(config.patterns[0]?.dots ?? []));
  const [light, setLight] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = useMemo(() => map(codomain, "id"), [codomain]);
  const counts = columnCounts(domainIds, dots);
  const check = checkFunctional(domainIds, rowIds, dots);
  const view = useMemo(
    () => ({ dots: new Set(map(dots, dotKey)), light, focus, counts: fromPairs(map(columnCounts(domainIds, dots), (c) => [c.x, c.n])) }),
    [dots, light, focus, domainIds]
  );
  const pattern = find(config.patterns, { id: patternId });
  const tagOf = (n: number) => ({ none: config.noneTag, one: config.oneTag, many: config.manyTag })[countTone(n)];

  const verdict = match({ light, ok: check.isFunction })
    .with({ light: false }, () => config.darkNote)
    .with({ ok: true }, () => config.verdictYes)
    .otherwise(() => config.verdictNo);

  const choose = (id: string) => {
    setPatternId(id);
    setDots(toDots(find(config.patterns, { id })?.dots ?? []));
    setFocus(null);
  };
  const pick = (key: string) => {
    const [x, y] = split(key, ">");
    setDots((d) => toggleDot(d, x, y));
    setFocus(key);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={fng.row()}>
        <span className={lab.label()}>{config.patternsLabel}</span>
        {map(config.patterns, (p) => (
          <button key={p.id} type="button" onClick={() => choose(p.id)} className={lab.toggle({ active: p.id === patternId })}>
            <RichMathText text={p.label} />
          </button>
        ))}
        <button type="button" onClick={() => setLight((l) => !l)} className={lab.toggle({ active: light, outlined: true })}>
          {light ? <LightbulbOff className="mr-1 inline h-3.5 w-3.5" /> : <Lightbulb className="mr-1 inline h-3.5 w-3.5" />}
          {light ? config.lightOffLabel : config.lightOnLabel}
        </button>
      </div>
      {pattern && <p className={fng.note()}><RichMathText text={pattern.note} /></p>}

      <FngFrame3D
        domain={domain}
        codomain={codomain}
        view={view}
        hint={config.stageHint}
        tag={focus ? `${config.pickedPrefix} ⟨${split(focus, ">").join(", ")}⟩` : null}
        onPick={pick}
      />

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.columnsLabel}</span>
        <div className={fng.columnList()}>
          {map(counts, (c) => (
            <div key={c.x} className={fng.columnChip({ tone: light ? countTone(c.n) : "idle" })}>
              <RichMathText text={fillSlots(config.columnTemplate, { x: c.x, name: find(domain, { id: c.x })?.name ?? c.x, n: String(c.n) })} />
              {light && <span className={fng.columnTag()}>{tagOf(c.n)}</span>}
            </div>
          ))}
        </div>
        <p className={light ? fng.verdict({ ok: check.isFunction }) : fng.note()}>
          <RichMathText text={verdict} />
        </p>
        {light && <p className={fng.note()}><RichMathText text={config.lightNote} /></p>}
      </div>
    </section>
  );
}
