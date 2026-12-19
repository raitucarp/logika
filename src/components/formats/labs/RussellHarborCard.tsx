"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { filter, includes, map, size, take, without } from "lodash-es";
import type { RussellHarborConfig } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";

const setTex = (name: string, texs: string[]) =>
  `${name} = ${size(texs) === 0 ? "\\emptyset" : `\\{ ${texs.join(",\\; ")} \\}`}`;

const TAP_SHRINK = { scale: 0.94 };
const ENTRY_FROM = { opacity: 0, x: -10 };
const ENTRY_TO = { opacity: 1, x: 0 };

export function RussellHarborCard({ config }: { readonly config: RussellHarborConfig }) {
  const [memberIds, setMemberIds] = useState<string[]>(config.defaultIds);
  const [probe, setProbe] = useState(0);

  const members = filter(config.pool, ({ id }) => includes(memberIds, id));
  const survivors = filter(members, ({ selfMember }) => !selfMember);
  const isProbeDone = probe >= size(config.probeSteps);

  const toggle = (id: string) =>
    setMemberIds((prev) => (includes(prev, id) ? without(prev, id) : [...prev, id]));

  function reset() {
    setMemberIds(config.defaultIds);
    setProbe(0);
  }

  const safeBadge = isProbeDone ? <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.safeBadge} /></span> : null;
  const poolButtons = config.pool.map(({ id, tex }) => {
    const isMember = includes(memberIds, id);
    const toggleShip = () => toggle(id);
    return (
      <motion.button
        key={id}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={toggleShip}
        className={lab.memberToggle({ active: isMember, shape: "mono", fill: "secondary" })}
      >
        <MathTex tone={mathToneOn(isMember)} tex={tex} />
      </motion.button>
    );
  });
  const memberRows = members.map(({ selfMember, id, tex }) => {
    const passTag = selfMember ? config.blockTag : config.passTag;
    return (
      <div key={id} className={s.memberRow({ passes: !selfMember })}>
        <MathTex tex={tex} />
        <span className={s.memberTag({ passes: !selfMember })}>
          <RichMathText text={passTag} />
        </span>
      </div>
    );
  });
  const probeLines = take(config.probeSteps, probe).map((line, idx) => (
    <motion.li key={line} initial={ENTRY_FROM} animate={ENTRY_TO} className={s.chainStep({ final: idx === size(config.probeSteps) - 1 })}>
      <span className={s.chainIndex()}>{idx + 1}</span>
      <span><RichMathText text={line} /></span>
    </motion.li>
  ));
  const probeNext = () => setProbe((p) => p + 1);
  const probeButtonLabel = probe === 0 ? config.probeLabel : config.probeNextLabel;
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        {safeBadge}
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>
      <div className={s.formula()}><MathTex tex={config.formulaTex} /></div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.setALabel}</div>
        <div className="flex flex-wrap gap-2">
          {poolButtons}
        </div>
      </div>

      <div className={s.harborLayout()}>
        <div className="space-y-2">
          <div className="overflow-x-auto text-sm"><MathTex tex={setTex(config.setNameTex, map(members, "tex"))} /></div>
          {memberRows}
        </div>
        <div className={s.collection()}>
          <div className={lab.label({ size: "xs", caps: true })}>{config.resultLabel}</div>
          <div className="overflow-x-auto text-base"><MathTex tex={setTex(config.resultNameTex, map(survivors, "tex"))} /></div>
        </div>
      </div>

      <div className="space-y-2">
        <ol className={s.chain()}>
          {probeLines}
        </ol>
        <div className={s.choiceRow()}>
          <button type="button" onClick={probeNext} disabled={isProbeDone} className={lab.toggle({ active: !isProbeDone, shape: "pill" })}>
            <RichMathText text={probeButtonLabel} />
          </button>
          <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
            {config.resetLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
