"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RatBlendOps } from "./RatBlendOps";
import { RatEmbedPanel } from "./RatEmbedPanel";
import { scaled } from "./rat-math";
import { pourable, teaHex } from "./rat-tea";
import type { RatWriters } from "./rat-text";
import { useRatBlend, type RatBlend, type RatBlendTab, type RatSide } from "./use-rat-blend";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

/** One side of the calculator: which class (by its simplest member) and which representative ⟨ka, kb⟩ of it. */
function SidePicker({ config, blend, side, w }: { readonly config: RatBlendConfig; readonly blend: RatBlend; readonly side: RatSide; readonly w: RatWriters }) {
  const pick = blend.sides[side];
  const tone = side === "first" ? "gold" : "teal";
  const base = find(config.classes, { id: pick.classId })?.pair ?? { a: 0, b: 1 };
  const sideLabel = side === "first" ? config.firstLabel : config.secondLabel;
  const teaStyle: React.CSSProperties = { backgroundColor: teaHex(base) };
  const teaSwatch = pourable(base) ? <span className={rat.swatch()} style={teaStyle} /> : null;
  const classButtons = map(config.classes, ({ id, label }) => {
    const chooseThisClass = () => blend.chooseClass(side, id);
    return (
      <button key={id} type="button" onClick={chooseThisClass} className={lab.toggle({ active: id === pick.classId, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const factorButtons = map(config.factors, (k) => {
    const chooseThisFactor = () => blend.chooseFactor(side, k);
    return (
      <button key={k} type="button" onClick={chooseThisFactor} className={lab.toggle({ active: k === pick.k, outlined: true, shape: "tile", className: "px-2.5" })}>
        {w.stagePair(scaled(base, k))}
      </button>
    );
  });
  return (
    <div className={rat.side()}>
      <div className={rat.sideHead({ tone })}>
        <span>{sideLabel}</span>
        {teaSwatch}
      </div>
      <div className={rat.row()}>
        {classButtons}
      </div>
      <span className={rat.label()}>{config.repLabel}</span>
      <div className={rat.row()}>
        {factorButtons}
      </div>
    </div>
  );
}

/**
 * Lab 2 · Nek Saniah's blend book. Two classes, each picked by any representative: the sum [ad + bc, bd], the
 * product [ac, bd] and the order (by the sign of s − r) are computed from the representatives, and the history
 * shows the result's class staying put when a representative is swapped. The second tab embeds ℤ as [i, 1].
 */
export function RatBlendCard({ config, w }: { readonly config: RatBlendConfig; readonly w: RatWriters }) {
  const blend = useRatBlend(config);
  const tabs: { id: RatBlendTab; label: string }[] = [
    { id: "ops", label: config.opsTab },
    { id: "embed", label: config.embedTab },
  ];

  const tabButtons = map(tabs, ({ id, label }) => {
    const chooseTab = () => blend.setTab(id);
    return (
      <button key={id} type="button" onClick={chooseTab} className={lab.segmentItem({ active: id === blend.tab })}>
        {label}
      </button>
    );
  });
  const tabBody = blend.tab === "ops" ? (
    <div className={rat.layout()}>
      <div className="min-w-0 space-y-3">
        <SidePicker config={config} blend={blend} side="first" w={w} />
        <SidePicker config={config} blend={blend} side="second" w={w} />
      </div>
      <RatBlendOps config={config} blend={blend} w={w} />
    </div>
  ) : (
    <RatEmbedPanel config={config} blend={blend} w={w} />
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={lab.segment({ className: "w-fit" })}>
        {tabButtons}
      </div>

      {tabBody}
    </section>
  );
}
