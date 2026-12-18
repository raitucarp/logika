import React from "react";
import { match, P } from "ts-pattern";
import type { CssVarStyle } from "@/lib/css-vars";
import { heroLabel as s } from "./HeroLabels.styles";
import { familyColor, heroLabels, type HeroLabel } from "./heroLayers";

type LabelState = "idle" | "on" | "off";

/** Offsets as CSS variables for one screen size: `p` for phones, `l` for laptops (the styles switch at lg). */
const offsetVars = (screen: "p" | "l", [dx, dy]: number[]): CssVarStyle => ({
  [`--${screen}x`]: `${dx}px`,
  [`--${screen}y`]: `${dy}px`,
  [`--${screen}t`]: dx < 0 ? "-100%" : "0%",
});

/** The phone set, then the laptop set; a label with no phone offset uses its laptop one on phones too. */
const offsets = (to: number[], phoneTo?: number[]): CssVarStyle => ({
  ...offsetVars("p", phoneTo ?? to),
  ...offsetVars("l", to),
});

/** Each label its own slow sway (see .hero-label in globals.css), so the set never moves in step. */
const sway = (labelIndex: number): CssVarStyle => ({
  "--sway-t": `${3.4 + (labelIndex % 5) * 0.55}s`,
  "--sway-d": `-${((labelIndex * 1.37) % 4).toFixed(2)}s`,
});

/** Idle while nothing is hovered; otherwise lit if it is the hovered label, dimmed if not. */
const stateOf = (id: string, active: HeroLabel | null): LabelState =>
  match(active)
    .with(null, () => "idle" as const)
    .with({ id }, () => "on" as const)
    .with(P.nonNullable, () => "off" as const)
    .exhaustive();

interface Props {
  readonly layer: string;
  readonly active: HeroLabel | null;
  readonly onHover: (label: HeroLabel | null) => void;
}

interface LabelTagProps extends Omit<Props, "layer"> {
  readonly label: HeroLabel;
}

function LabelTag({ label, active, onHover }: LabelTagProps) {
  const { id, at: [x, y], to, phoneTo, family, text } = label;
  const state = stateOf(id, active);
  const [phoneX, phoneY] = phoneTo ?? to;
  const [laptopX, laptopY] = to;
  const hasPhoneSpot = Boolean(phoneTo);
  const tagStyle: CssVarStyle = {
    left: `${x}%`,
    top: `${y}%`,
    "--family": familyColor(family),
    ...offsets(to, phoneTo),
    ...sway(heroLabels.indexOf(label)),
  };
  const handlePointerEnter = () => onHover(label);
  const handlePointerLeave = () => onHover(null);
  return (
    <span
      className={s.root({ phone: hasPhoneSpot, state })}
      style={tagStyle}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <svg className={s.leader({ state })} width="1" height="1" overflow="visible">
        <line className={s.line({ at: "phone" })} x1="0" y1="0" x2={phoneX} y2={phoneY} />
        <line className={s.line({ at: "laptop" })} x1="0" y1="0" x2={laptopX} y2={laptopY} />
      </svg>
      <span className={s.dot({ state })} />
      <span className={s.text({ state })}>{text}</span>
    </span>
  );
}

/** The concept each element of one panorama layer stands for, with a faint leader line to it.
 * Hovering a tag spotlights its element (see HeroSpotlight). */
export function HeroLabels({ layer, active, onHover }: Props) {
  const layerLabels = heroLabels.filter(({ layer: labelLayer }) => labelLayer === layer);
  const labelTags = layerLabels.map((label) => (
    <LabelTag key={label.id} label={label} active={active} onHover={onHover} />
  ));
  return <>{labelTags}</>;
}
