"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { filter, includes, map, size, take, without } from "lodash-es";
import type { RussellHarborConfig } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";

const setTex = (name: string, texs: string[]) =>
  `${name} = ${size(texs) === 0 ? "\\emptyset" : `\\{ ${texs.join(",\\; ")} \\}`}`;

export function RussellHarborCard({ config }: { config: RussellHarborConfig }) {
  const [memberIds, setMemberIds] = useState<string[]>(config.defaultIds);
  const [probe, setProbe] = useState(0);

  const members = filter(config.pool, (item) => includes(memberIds, item.id));
  const survivors = filter(members, (item) => !item.selfMember);
  const probeDone = probe >= size(config.probeSteps);

  const toggle = (id: string) =>
    setMemberIds((prev) => (includes(prev, id) ? without(prev, id) : [...prev, id]));

  function reset() {
    setMemberIds(config.defaultIds);
    setProbe(0);
  }

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        {probeDone && <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.safeBadge} /></span>}
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>
      <div className={s.formula()}><MathTex tex={config.formulaTex} /></div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.setALabel}</div>
        <div className="flex flex-wrap gap-2">
          {config.pool.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => toggle(item.id)}
              className={lab.memberToggle({ active: includes(memberIds, item.id), shape: "mono", fill: "secondary" })}
            >
              <MathTex tex={item.tex} />
            </motion.button>
          ))}
        </div>
      </div>

      <div className={s.harborLayout()}>
        <div className="space-y-2">
          <div className="overflow-x-auto text-sm"><MathTex tex={setTex(config.setNameTex, map(members, "tex"))} /></div>
          {members.map((item) => (
            <div key={item.id} className={s.memberRow({ passes: !item.selfMember })}>
              <MathTex tex={item.tex} />
              <span className={s.memberTag({ passes: !item.selfMember })}>
                <RichMathText text={item.selfMember ? config.blockTag : config.passTag} />
              </span>
            </div>
          ))}
        </div>
        <div className={s.collection()}>
          <div className={lab.label({ size: "xs", caps: true })}>{config.resultLabel}</div>
          <div className="overflow-x-auto text-base"><MathTex tex={setTex(config.resultNameTex, map(survivors, "tex"))} /></div>
        </div>
      </div>

      <div className="space-y-2">
        <ol className={s.chain()}>
          {take(config.probeSteps, probe).map((line, idx) => (
            <motion.li key={line} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={s.chainStep({ final: idx === size(config.probeSteps) - 1 })}>
              <span className={s.chainIndex()}>{idx + 1}</span>
              <span><RichMathText text={line} /></span>
            </motion.li>
          ))}
        </ol>
        <div className={s.choiceRow()}>
          <button type="button" onClick={() => setProbe((p) => p + 1)} disabled={probeDone} className={lab.toggle({ active: !probeDone, shape: "pill" })}>
            <RichMathText text={probe === 0 ? config.probeLabel : config.probeNextLabel} />
          </button>
          <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
            {config.resetLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
