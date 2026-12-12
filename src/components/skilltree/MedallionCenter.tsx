import React from "react";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { polar } from "./types";
import { medallion as s } from "./MedallionCenter.styles";

export function MedallionCenter() {
  return (
    <g>
      <circle cx="0" cy="0" r="126" strokeWidth="3" className={s.disc()} />
      <circle cx="0" cy="0" r="118" fill="none" strokeWidth="1.2" strokeDasharray="6 6" className={s.dashedRing()} />
      <image
        href="/images/site/part-sfr-hero.webp"
        x="-108"
        y="-108"
        width="216"
        height="216"
        clipPath="url(#almanac-center-clip)"
        preserveAspectRatio="xMidYMid slice"
      />
      <circle cx="0" cy="0" r="108" fill="none" strokeWidth="2.5" strokeOpacity="0.85" className={s.portraitRing()} />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const p = polar(122, deg);
        return (
          <circle
            key={deg}
            cx={p.x}
            cy={p.y}
            r={deg % 60 === 0 ? 4.5 : 2.2}
            className={s.tick({ major: deg % 60 === 0 })}
          />
        );
      })}
      <rect x="-60" y="72" width="120" height="24" rx="12" strokeWidth="1.2" className={s.plate()} />
      <text x="0" y="88" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.6" className={s.label()}>
        {skilltreeCopy.canvas.centerMedallion}
      </text>
    </g>
  );
}
