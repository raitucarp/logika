"use client";

import React from "react";
import { map } from "lodash-es";
import type { FnbBenchConfig, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnbMapSvg } from "./FnbMapSvg";
import { FnbVerdictPanel } from "./FnbVerdictPanel";
import { arrowsTex, fillSlots, nameOf } from "./fnb-function-math";
import { useFnbMapping } from "./use-fnb-mapping";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

/** Lab 1: a mapping bench. Draw arrows from the daerah asal to the daerah kawan and watch the verdict change. */
export function FnbBenchCard({ config, verdict }: { config: FnbBenchConfig; verdict: FnbVerdictCopy }) {
  const m = useFnbMapping(config.presets);
  if (!m.preset) return null;
  const { preset } = m;
  const hint = m.picked === null ? config.pickHint : fillSlots(config.pickedHint, { x: nameOf(preset.domain, m.picked) });

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => m.choose(p.id)} className={lab.toggle({ active: p.id === m.presetId && !m.edited, shape: "pill" })}>
            {p.label}
          </button>
        ))}
        <button type="button" onClick={m.clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {config.clearLabel}
        </button>
      </div>
      <p className={prop.note()}><RichMathText text={preset.note} /></p>

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <FnbMapSvg
            domain={preset.domain}
            codomain={preset.codomain}
            arrows={m.arrows}
            report={m.report}
            domainLabel={config.domainLabel}
            codomainLabel={config.codomainLabel}
            selected={m.picked}
            onDomainClick={m.pickArgument}
            onCodomainClick={m.pickValue}
          />
          <p className={prop.graphHint()}><RichMathText text={hint} /></p>
          <div className={prop.relationBox()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.relationLabel}</span>
            <div><MathTex tex={arrowsTex(m.arrows)} /></div>
          </div>
        </div>
        <FnbVerdictPanel copy={verdict} mapping={preset} report={m.report} label={config.checklistLabel} />
      </div>
    </section>
  );
}
