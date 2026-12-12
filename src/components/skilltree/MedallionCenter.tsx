import React from "react";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { polar } from "./types";

export function MedallionCenter() {
  return (
    <g>
      <circle cx="0" cy="0" r="126" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="3" />
      <circle cx="0" cy="0" r="118" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="6 6" />
      <image
        href="/images/site/part-sfr-hero.webp"
        x="-108"
        y="-108"
        width="216"
        height="216"
        clipPath="url(#almanac-center-clip)"
        preserveAspectRatio="xMidYMid slice"
      />
      <circle cx="0" cy="0" r="108" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeOpacity="0.85" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const p = polar(122, deg);
        return (
          <circle
            key={deg}
            cx={p.x}
            cy={p.y}
            r={deg % 60 === 0 ? 4.5 : 2.2}
            fill={deg % 60 === 0 ? "var(--accent-gold)" : "var(--border-strong)"}
          />
        );
      })}
      <rect x="-60" y="72" width="120" height="24" rx="12" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
      <text x="0" y="88" textAnchor="middle" fill="var(--ink-primary)" fontSize="11" fontWeight="700" letterSpacing="1.6">
        {skilltreeCopy.canvas.centerMedallion}
      </text>
    </g>
  );
}
