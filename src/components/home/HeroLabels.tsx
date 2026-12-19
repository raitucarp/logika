import React from "react";
import { match, P } from "ts-pattern";
import type { CssVarStyle } from "@/lib/css-vars";
import { heroLabel as s } from "./HeroLabels.styles";
import { familyColor, heroLabels, type HeroLabel } from "./heroLayers";

type LabelState = "idle" | "on" | "off";

/** The drawing is a single point that its lines spill out of. */
const LEADER_CANVAS = { width: "1", height: "1", overflow: "visible" } as const;
const LEADER_START = { x1: "0", y1: "0" } as const;
const PHONE_LINE_CLASS_NAME = s.line({ at: "phone" });
const LAPTOP_LINE_CLASS_NAME = s.line({ at: "laptop" });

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

/** The faint line from the element to its tag, one for each screen size. */
function LeaderLines({ to, phoneTo, state }: Pick<HeroLabel, "to" | "phoneTo"> & { readonly state: LabelState }) {
  const [phoneX, phoneY] = phoneTo ?? to;
  const [laptopX, laptopY] = to;
  return (
    <svg className={s.leader({ state })} {...LEADER_CANVAS}>
      <line className={PHONE_LINE_CLASS_NAME} {...LEADER_START} x2={phoneX} y2={phoneY} />
      <line className={LAPTOP_LINE_CLASS_NAME} {...LEADER_START} x2={laptopX} y2={laptopY} />
    </svg>
  );
}

function LabelTag({ label, active, onHover }: LabelTagProps) {
  const { id, at: [x, y], to, phoneTo, family, text } = label;
  const state = stateOf(id, active);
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
      <LeaderLines to={to} phoneTo={phoneTo} state={state} />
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
