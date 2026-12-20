"use client";

import React from "react";
import { ArrowLeftRight, Link2, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { EquTrayDiagram, type TrayColumn, type TrayKind } from "./EquTrayDiagram";
import { EquMapPickers } from "./EquMapPickers";
import { composeLinks, identityLinks, judgeTrays, reverseLinks } from "./equ-tray-math";
import { reverseVerdict, trayVerdict, type TrayVerdict } from "./equ-tray-verdict";
import type { EquTraysBench } from "./use-equ-trays";
import { LAB_BUTTONS } from "./lab-looks";
import { equ } from "./EquinumerosityLabs.styles";

interface PanelProps {
  readonly config: EquTraysConfig;
  readonly bench: EquTraysBench;
}

const col = (caption: string, kind: TrayKind, items: EquTraysConfig["diners"]): TrayColumn => ({
  caption,
  kind,
  items: map(items, ({ id, name }) => ({ id, text: name })),
});

export const Verdicts = ({ items }: { readonly items: TrayVerdict[] }) => {
  const verdictLines = map(items, ({ isOk, text }, i) => <RichLine key={i} className={equ.verdict({ ok: isOk })} text={text} />);
  return <div className={equ.panel()}>{verdictLines}</div>;
};

/** Reflexivity: Id_A lays every diner against himself, a bijection A → A. */
export function EquReflPanel({ config: c }: PanelProps) {
  const id = identityLinks(c.diners);
  const v = trayVerdict(c, judgeTrays(c.diners, c.diners, id), c.tex.id, c.diners, c.diners);
  const identityTray = {
    columns: [col(c.captions.a, "diner", c.diners), col(c.captions.a, "diner", c.diners)],
    arrows: [{ from: 0, to: 1, links: id }],
  } as const;
  return (
    <div className={equ.panel()}>
      <EquTrayDiagram {...identityTray} />
      <Verdicts items={[v]} />
    </div>
  );
}

/** Symmetry: set f, then turn every cord around; f⁻¹ is a bijection again exactly when f was one. */
export function EquSymPanel({ config: c, bench }: PanelProps) {
  const { f, isFlipped } = bench.state;
  const back = reverseLinks(f);
  const v = isFlipped
    ? reverseVerdict(c, judgeTrays(c.plates, c.diners, back), back, c.tex.fInv, c.plates, c.diners)
    : trayVerdict(c, judgeTrays(c.diners, c.plates, f), c.tex.f, c.diners, c.plates);
  const flipLabel = isFlipped ? c.unflipLabel : c.flipLabel;
  const flipArrows = [
    isFlipped
      ? { from: 1, to: 0, links: back, report: judgeTrays(c.plates, c.diners, back) }
      : { from: 0, to: 1, links: f, report: judgeTrays(c.diners, c.plates, f) },
  ];
  const forthPickersTitle = `$${c.tex.f}$`;
  const flippedTrayColumns = [col(c.captions.a, "diner", c.diners), col(c.captions.b, "plate", c.plates)] as const;
  return (
    <div className={equ.panel()}>
      <EquMapPickers title={forthPickersTitle} from={c.diners} to={c.plates} links={f} label={c.pickerLabel} onPick={bench.setF} />
      <div className={equ.row()}>
        <LabAction icon={ArrowLeftRight} label={flipLabel} onClick={bench.toggleFlip} className={LAB_BUTTONS.main} />
        <button type={BUTTON_TYPE} onClick={bench.resetMaps} className={LAB_BUTTONS.outlined}>
          <RotateCcw className={ICON_SIZES.sm} />
        </button>
      </div>
      <EquTrayDiagram columns={flippedTrayColumns} arrows={flipArrows} />
      <Verdicts items={[v]} />
    </div>
  );
}

/** Transitivity: f lays plates by diners, g lays bowls by plates; chained, g ∘ f lays a bowl by every diner. */
export function EquTransPanel({ config: c, bench }: PanelProps) {
  const { f, g, isComposed } = bench.state;
  const gf = composeLinks(f, g);
  const vf = trayVerdict(c, judgeTrays(c.diners, c.plates, f), c.tex.f, c.diners, c.plates);
  const vg = trayVerdict(c, judgeTrays(c.plates, c.bowls, g), c.tex.g, c.plates, c.bowls);
  const vgf = trayVerdict(c, judgeTrays(c.diners, c.bowls, gf), c.tex.gf, c.diners, c.bowls);
  const a = col(c.captions.a, "diner", c.diners);
  const b = col(c.captions.b, "plate", c.plates);
  const cc = col(c.captions.c, "bowl", c.bowls);
  const composeLabel = isComposed ? c.splitLabel : c.composeLabel;
  const composeColumns = isComposed ? [a, cc] : [a, b, cc];
  const composeArrows = isComposed
    ? [{ from: 0, to: 1, links: gf, report: judgeTrays(c.diners, c.bowls, gf) }]
    : [
        { from: 0, to: 1, links: f, report: judgeTrays(c.diners, c.plates, f) },
        { from: 1, to: 2, links: g, report: judgeTrays(c.plates, c.bowls, g) },
      ];
  const composeItems = isComposed ? [vf, vg, vgf] : [vf, vg];
  const firstPickersTitle = `$${c.tex.f}$`;
  const secondPickersTitle = `$${c.tex.g}$`;
  return (
    <div className={equ.panel()}>
      <EquMapPickers title={firstPickersTitle} from={c.diners} to={c.plates} links={f} label={c.pickerLabel} onPick={bench.setF} />
      <EquMapPickers title={secondPickersTitle} from={c.plates} to={c.bowls} links={g} label={c.pickerLabel} onPick={bench.setG} />
      <div className={equ.row()}>
        <LabAction icon={Link2} label={composeLabel} onClick={bench.toggleCompose} className={LAB_BUTTONS.main} />
        <button type={BUTTON_TYPE} onClick={bench.resetMaps} className={LAB_BUTTONS.outlined}>
          <RotateCcw className={ICON_SIZES.sm} />
        </button>
      </div>
      <EquTrayDiagram columns={composeColumns} arrows={composeArrows} />
      <Verdicts items={composeItems} />
    </div>
  );
}
