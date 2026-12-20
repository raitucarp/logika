"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { isEmpty, join, map, size } from "lodash-es";
import type { ReflEncodingConfig } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { toggleMember } from "./pairs-math";
import { crossReadTex, kuratowskiKeys, orderPairs, pickPairs, sameFamily, swappedKeys, type OrderPair } from "./refl-encoding-math";
import { ReflEncodingColumn } from "./ReflEncodingColumn";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";
import { type Pick, REFL_ENCODING_CARD, FaultChoice, FamilyFormulas } from "./ReflEncodingCard-parts";

const TAP_SHRINK = { scale: 0.94 };

interface EqualityBannerProps {
  readonly config: ReflEncodingConfig;
  readonly rKeys: string[];
  readonly sKeys: string[];
}

/** Whether the two codes are equal sets. */
function EqualityBanner({ config, rKeys, sKeys }: EqualityBannerProps) {
  const isEqual = sameFamily(rKeys, sKeys);
  const verdictTex = `R ${isEqual ? "=" : "\\neq"} S`;
  const equalityIcon = isEqual ? <CheckCircle2 {...REFL_ENCODING_CARD.equalIcon} /> : <XCircle className={lab.resultIcon()} />;
  const equalityBanner = isEqual ? config.equalBanner : config.differentBanner;
  return (
    <div className={lab.resultBanner({ isEqual })}>
      <div {...REFL_ENCODING_CARD.equalityRow}>
        {equalityIcon}
        <span {...REFL_ENCODING_CARD.equalityText}>
          <RichMathText text={equalityBanner} />
        </span>
      </div>
      <span className={LAB_BADGES.selection}>
        <MathTex tex={verdictTex} />
      </span>
    </div>
  );
}

interface CodeColumnsProps {
  readonly config: ReflEncodingConfig;
  readonly pairs: OrderPair[];
}

/** The same pair coded in two ways. */
function CodeColumns({ config, pairs }: CodeColumnsProps) {
  const crossRead = { prefix: config.crossReadPrefix, verdict: config.crossReadVerdict, tex: crossReadTex };
  return (
    <div className={s.columns()}>
      <ReflEncodingColumn
        {...REFL_ENCODING_CARD.kuratowskiColumn}
        title={config.kuratowskiTitle}
        ruleTex={config.kuratowskiRuleTex}
        decodeHint={config.kuratowskiDecodeHint}
        pairs={pairs}
        crossRead={crossRead}
      />
      <ReflEncodingColumn
        {...REFL_ENCODING_CARD.swappedColumn}
        title={config.swappedTitle}
        ruleTex={config.swappedRuleTex}
        decodeHint={config.swappedDecodeHint}
        pairs={pairs}
      />
    </div>
  );
}

/** Experiment 1: the same order on ℕ, encoded with ⟨·,·⟩ and with ‖·,·‖, gives two different sets. */
export function ReflEncodingCard({ config }: { readonly config: ReflEncodingConfig }) {
  const all = useMemo(() => orderPairs(config.numbers), [config.numbers]);
  const [keys, setKeys] = useState<string[]>(config.defaultPairs);
  const [pick, setPick] = useState<Pick>(null);

  const pairs = pickPairs(all, keys);
  const rKeys = kuratowskiKeys(pairs);
  const sKeys = swappedKeys(pairs);

  const readingTex = isEmpty(pairs)
    ? "\\emptyset"
    : join(
        map(pairs, ({ n, m }) => `${n} < ${m}`),
        ",\\; ",
      );

  function reset() {
    setKeys(config.defaultPairs);
    setPick(null);
  }

  const pairButtons = all.map(({ key, n, m }) => {
    const togglePair = () => setKeys((prev) => toggleMember(prev, key));
    const pairButtonClassName = lab.memberToggle({ active: keys.includes(key), shape: "mono", fill: "secondary" });
    const pairTex = `${n} < ${m}`;
    return (
      <motion.button key={key} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={togglePair} className={pairButtonClassName}>
        <MathTex tone={mathToneOn(keys.includes(key))} tex={pairTex} />
      </motion.button>
    );
  });

  const readingNote = isEmpty(pairs) ? config.emptyNote : config.sameReadingNote;

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={lab.eyebrow()} />
        <span className={LAB_BADGES.selection}>
          {size(pairs)}/{size(all)}
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.pickLabel} />
        </div>
        <div className={s.pickRow()}>{pairButtons}</div>
      </div>

      <CodeColumns config={config} pairs={pairs} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.readingTitle}</div>
        <FormulaBox className={s.formula()} tex={readingTex} />
        <RichLine className={s.hint()} text={readingNote} />
      </div>

      <EqualityBanner config={config} rKeys={rKeys} sKeys={sKeys} />
      <FamilyFormulas rKeys={rKeys} sKeys={sKeys} pairs={pairs} config={config} />

      <FaultChoice setPick={setPick} config={config} pick={pick} reset={reset} />
    </section>
  );
}
