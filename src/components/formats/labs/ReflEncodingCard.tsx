"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { isEmpty, join, map, size } from "lodash-es";
import type { ReflEncodingConfig } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { toggleMember } from "./pairs-math";
import {
  crossReadTex, familyTex, kuratowskiFamily, kuratowskiKeys, kuratowskiRowTex, orderPairs, pickPairs,
  sameFamily, sharedMembers, swappedFamily, swappedKeys, swappedRowTex,
} from "./refl-encoding-math";
import { ReflEncodingColumn } from "./ReflEncodingColumn";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

type Pick = "r" | "s" | null;

const TAP_SHRINK = { scale: 0.94 };
const VERDICT_FROM = { opacity: 0, y: 8 };
const VERDICT_TO = { opacity: 1, y: 0 };

/** Experiment 1: the same order on ℕ, encoded with ⟨·,·⟩ and with ‖·,·‖, gives two different sets. */
export function ReflEncodingCard({ config }: { readonly config: ReflEncodingConfig }) {
  const all = useMemo(() => orderPairs(config.numbers), [config.numbers]);
  const [keys, setKeys] = useState<string[]>(config.defaultPairs);
  const [pick, setPick] = useState<Pick>(null);

  const pairs = pickPairs(all, keys);
  const rKeys = kuratowskiKeys(pairs);
  const sKeys = swappedKeys(pairs);
  const isEqual = sameFamily(rKeys, sKeys);
  const shared = size(sharedMembers(rKeys, sKeys));
  const readingTex = isEmpty(pairs) ? "\\emptyset" : join(map(pairs, ({ n, m }) => `${n} < ${m}`), ",\\; ");
  const verdictTex = `R ${isEqual ? "=" : "\\neq"} S`;

  function reset() {
    setKeys(config.defaultPairs);
    setPick(null);
  }

  const pairButtons = all.map(({ key, n, m }) => {
    const togglePair = () => setKeys((prev) => toggleMember(prev, key));
    return (
      <motion.button
        key={key}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={togglePair}
        className={lab.memberToggle({ active: keys.includes(key), shape: "mono", fill: "secondary" })}
      >
        <MathTex tone={mathToneOn(keys.includes(key))} tex={`${n} < ${m}`} />
      </motion.button>
    );
  });
  const crossRead = { prefix: config.crossReadPrefix, verdict: config.crossReadVerdict, tex: crossReadTex };
  const readingNote = isEmpty(pairs) ? config.emptyNote : config.sameReadingNote;
  const equalityIcon = isEqual ? <CheckCircle2 className={lab.resultIcon({ isEqual: true })} /> : <XCircle className={lab.resultIcon()} />;
  const equalityBanner = isEqual ? config.equalBanner : config.differentBanner;
  const codeButtons = (["r", "s"] as const).map((code) => {
    const chooseCode = () => setPick(code);
    const codeLabel = code === "r" ? config.chooseRLabel : config.chooseSLabel;
    return (
      <button key={code} type="button" onClick={chooseCode} className={lab.toggle({ active: pick === code, shape: "block", outlined: true })}>
        <RichMathText text={codeLabel} />
      </button>
    );
  });
  const verdictLine = pick ? (
    <motion.p key={pick} initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.chooseVerdict} />
    </motion.p>
  ) : null;
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow()}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        <span className={lab.badge({ tone: "selection" })}>{size(pairs)}/{size(all)}</span>
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.pickLabel} /></div>
        <div className={s.pickRow()}>
          {pairButtons}
        </div>
      </div>

      <div className={s.columns()}>
        <ReflEncodingColumn
          code="r"
          title={config.kuratowskiTitle}
          ruleTex={config.kuratowskiRuleTex}
          decodeHint={config.kuratowskiDecodeHint}
          pairs={pairs}
          rowTex={kuratowskiRowTex}
          crossRead={crossRead}
        />
        <ReflEncodingColumn
          code="s"
          title={config.swappedTitle}
          ruleTex={config.swappedRuleTex}
          decodeHint={config.swappedDecodeHint}
          pairs={pairs}
          rowTex={swappedRowTex}
        />
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.readingTitle}</div>
        <div className={s.formula()}><MathTex tex={readingTex} /></div>
        <p className={s.hint()}><RichMathText text={readingNote} /></p>
      </div>

      <div className={lab.resultBanner({ isEqual })}>
        <div className="flex items-center gap-2.5">
          {equalityIcon}
          <span className={text({ size: "sm", tone: "ink", weight: "semibold" })}>
            <RichMathText text={equalityBanner} />
          </span>
        </div>
        <span className={lab.badge({ tone: "selection" })}><MathTex tex={verdictTex} /></span>
      </div>
      <div className="space-y-1.5">
        <div className={s.formula()}><MathTex tex={familyTex("R", kuratowskiFamily(pairs))} /></div>
        <div className={s.formula()}><MathTex tex={familyTex("S", swappedFamily(pairs))} /></div>
        <p className={s.hint()}><RichMathText text={config.sharedLabel} /> <strong>{shared}</strong></p>
      </div>

      <div className="space-y-3">
        <p className={text({ size: "md", tone: "ink", weight: "semibold" })}><RichMathText text={config.choosePrompt} /></p>
        <div className={s.choiceRow()}>
          {codeButtons}
          <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>{config.resetLabel}</button>
        </div>
        {verdictLine}
      </div>
    </section>
  );
}
