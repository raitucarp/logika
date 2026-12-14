"use client";

import React from "react";
import { ArrowLeftRight, Link2, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { EquTrayDiagram, type TrayColumn, type TrayKind } from "./EquTrayDiagram";
import { EquMapPickers } from "./EquMapPickers";
import { composeLinks, identityLinks, judgeTrays, reverseLinks } from "./equ-tray-math";
import { reverseVerdict, trayVerdict, type TrayVerdict } from "./equ-tray-verdict";
import type { EquTraysBench } from "./use-equ-trays";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

interface PanelProps {
  config: EquTraysConfig;
  bench: EquTraysBench;
}

const col = (caption: string, kind: TrayKind, items: EquTraysConfig["diners"]): TrayColumn => ({
  caption,
  kind,
  items: map(items, (i) => ({ id: i.id, text: i.name })),
});

export const Verdicts = ({ items }: { items: TrayVerdict[] }) => (
  <div className={equ.panel()}>
    {map(items, (v, i) => <p key={i} className={equ.verdict({ ok: v.ok })}><RichMathText text={v.text} /></p>)}
  </div>
);

/** Reflexivity: Id_A lays every diner against himself, a bijection A → A. */
export function EquReflPanel({ config: c }: PanelProps) {
  const id = identityLinks(c.diners);
  const v = trayVerdict(c, judgeTrays(c.diners, c.diners, id), c.tex.id, c.diners, c.diners);
  return (
    <div className={equ.panel()}>
      <EquTrayDiagram columns={[col(c.captions.a, "diner", c.diners), col(c.captions.a, "diner", c.diners)]} arrows={[{ from: 0, to: 1, links: id }]} />
      <Verdicts items={[v]} />
    </div>
  );
}

/** Symmetry: set f, then turn every cord around; f⁻¹ is a bijection again exactly when f was one. */
export function EquSymPanel({ config: c, bench }: PanelProps) {
  const { f, flipped } = bench.state;
  const back = reverseLinks(f);
  const v = flipped
    ? reverseVerdict(c, judgeTrays(c.plates, c.diners, back), back, c.tex.fInv, c.plates, c.diners)
    : trayVerdict(c, judgeTrays(c.diners, c.plates, f), c.tex.f, c.diners, c.plates);
  return (
    <div className={equ.panel()}>
      <EquMapPickers title={`$${c.tex.f}$`} from={c.diners} to={c.plates} links={f} label={c.pickerLabel} onPick={bench.setF} />
      <div className={equ.row()}>
        <button type="button" onClick={bench.toggleFlip} className={lab.toggle({ active: true })}>
          <ArrowLeftRight className="mr-1 inline h-3.5 w-3.5" />{flipped ? c.unflipLabel : c.flipLabel}
        </button>
        <button type="button" onClick={bench.resetMaps} className={lab.toggle({ outlined: true })}><RotateCcw className="h-3.5 w-3.5" /></button>
      </div>
      <EquTrayDiagram
        columns={[col(c.captions.a, "diner", c.diners), col(c.captions.b, "plate", c.plates)]}
        arrows={[flipped ? { from: 1, to: 0, links: back, report: judgeTrays(c.plates, c.diners, back) } : { from: 0, to: 1, links: f, report: judgeTrays(c.diners, c.plates, f) }]}
      />
      <Verdicts items={[v]} />
    </div>
  );
}

/** Transitivity: f lays plates by diners, g lays bowls by plates; chained, g ∘ f lays a bowl by every diner. */
export function EquTransPanel({ config: c, bench }: PanelProps) {
  const { f, g, composed } = bench.state;
  const gf = composeLinks(f, g);
  const vf = trayVerdict(c, judgeTrays(c.diners, c.plates, f), c.tex.f, c.diners, c.plates);
  const vg = trayVerdict(c, judgeTrays(c.plates, c.bowls, g), c.tex.g, c.plates, c.bowls);
  const vgf = trayVerdict(c, judgeTrays(c.diners, c.bowls, gf), c.tex.gf, c.diners, c.bowls);
  const a = col(c.captions.a, "diner", c.diners);
  const b = col(c.captions.b, "plate", c.plates);
  const cc = col(c.captions.c, "bowl", c.bowls);
  return (
    <div className={equ.panel()}>
      <EquMapPickers title={`$${c.tex.f}$`} from={c.diners} to={c.plates} links={f} label={c.pickerLabel} onPick={bench.setF} />
      <EquMapPickers title={`$${c.tex.g}$`} from={c.plates} to={c.bowls} links={g} label={c.pickerLabel} onPick={bench.setG} />
      <div className={equ.row()}>
        <button type="button" onClick={bench.toggleCompose} className={lab.toggle({ active: true })}>
          <Link2 className="mr-1 inline h-3.5 w-3.5" />{composed ? c.splitLabel : c.composeLabel}
        </button>
        <button type="button" onClick={bench.resetMaps} className={lab.toggle({ outlined: true })}><RotateCcw className="h-3.5 w-3.5" /></button>
      </div>
      <EquTrayDiagram
        columns={composed ? [a, cc] : [a, b, cc]}
        arrows={
          composed
            ? [{ from: 0, to: 1, links: gf, report: judgeTrays(c.diners, c.bowls, gf) }]
            : [{ from: 0, to: 1, links: f, report: judgeTrays(c.diners, c.plates, f) }, { from: 1, to: 2, links: g, report: judgeTrays(c.plates, c.bowls, g) }]
        }
      />
      <Verdicts items={composed ? [vf, vg, vgf] : [vf, vg]} />
    </div>
  );
}
