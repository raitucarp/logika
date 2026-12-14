import React from "react";
import { heroLabel as s } from "./HeroLabels.styles";
import { familyColor, heroLabels, type HeroLabel } from "./heroLayers";

/** Offsets as CSS variables: the phone set, then the laptop set the styles switch to at lg. */
const offsets = (to: number[], phoneTo?: number[]) =>
  Object.fromEntries(
    ([["p", phoneTo ?? to], ["l", to]] as const).flatMap(([k, [dx, dy]]) => [
      [`--${k}x`, `${dx}px`],
      [`--${k}y`, `${dy}px`],
      [`--${k}t`, dx < 0 ? "-100%" : "0%"],
    ])
  );

/** Each label its own slow sway (see .hero-label in globals.css), so the set never moves in step. */
const sway = (i: number) => ({ "--sway-t": `${3.4 + (i % 5) * 0.55}s`, "--sway-d": `-${((i * 1.37) % 4).toFixed(2)}s` });

const stateOf = (id: string, active: HeroLabel | null) => (active ? (active.id === id ? "on" : "off") : "idle");

interface Props {
  layer: string;
  active: HeroLabel | null;
  onHover: (label: HeroLabel | null) => void;
}

/** The concept each element of one panorama layer stands for, with a faint leader line to it.
 * Hovering a tag spotlights its element (see HeroSpotlight). */
export function HeroLabels({ layer, active, onHover }: Props) {
  return heroLabels
    .filter((label) => label.layer === layer)
    .map((label) => {
      const { id, at: [x, y], to, phoneTo, family, text } = label;
      const state = stateOf(id, active);
      return (
        <span
          key={id}
          className={s.root({ phone: Boolean(phoneTo), state })}
          style={{ left: `${x}%`, top: `${y}%`, "--family": familyColor(family), ...offsets(to, phoneTo), ...sway(heroLabels.indexOf(label)) } as React.CSSProperties}
          onPointerEnter={() => onHover(label)}
          onPointerLeave={() => onHover(null)}
        >
          <svg className={s.leader({ state })} width="1" height="1" overflow="visible">
            <line className={s.line({ at: "phone" })} x1="0" y1="0" x2={(phoneTo ?? to)[0]} y2={(phoneTo ?? to)[1]} />
            <line className={s.line({ at: "laptop" })} x1="0" y1="0" x2={to[0]} y2={to[1]} />
          </svg>
          <span className={s.dot({ state })} />
          <span className={s.text({ state })}>{text}</span>
        </span>
      );
    });
}
