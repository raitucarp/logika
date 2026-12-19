"use client";

import React from "react";
import { match } from "ts-pattern";
import { GiCompass, GiTreasureMap, GiTrophyCup, GiCampfire, GiSparkles } from "react-icons/gi";
import { PiSunDuotone, PiMoonStarsDuotone } from "react-icons/pi";
import { formatPointCount } from "@/lib/gamification/points";
import type { ColorMode } from "@/store/atoms";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { siteHeader as s } from "../SiteHeader.styles";

const { brand, headerNav, headerActions } = navCopy;
const { rankTitlePrefix, pointsUnit, streakUnit } = headerActions;

/** The site's mark and name, linking home. */
export function BrandLink() {
  return (
    <AppLink href="/" className={s.brand()}>
      <span className={s.logoMark()}>
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <circle cx="12.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="19.5" cy="16" r="7.5" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" />
        </svg>
      </span>
      <div className={s.brandText()}>
        <span className={s.brandName()}>{brand.name}</span>
        <span className={s.tagline()}>{brand.tagline}</span>
      </div>
    </AppLink>
  );
}

/** The icon a header link carries, if any. */
const NavIcon = ({ icon }: { readonly icon: string }) =>
  match(icon)
    .with("map", () => <GiTreasureMap className={s.navIcon({ icon: "map" })} />)
    .with("compass", () => <GiCompass className={s.navIcon({ icon: "compass" })} />)
    .otherwise(() => null);

/** The site's main pages as header links. */
export function HeaderNavLinks() {
  const navLinks = headerNav.map(({ href, label, icon }) => (
    <AppLink key={href} href={href} className={s.navLink()}>
      <NavIcon icon={icon} />
      {label}
    </AppLink>
  ));
  return <>{navLinks}</>;
}

interface HeaderStatsProps {
  readonly rankTitle: string;
  readonly totalXp: number;
  readonly streakDays: number;
}

/** Points and streak, linking to the profile; the rank shows on hover. */
export function HeaderStats({ rankTitle, totalXp, streakDays }: HeaderStatsProps) {
  const rankHint = `${rankTitlePrefix}${rankTitle}`;
  const pointsLine = `${formatPointCount(totalXp)} ${pointsUnit}`;
  const streakLine = `${streakDays} ${streakUnit}`;
  return (
    <AppLink href="/profil/" className={s.stats()} title={rankHint}>
      <span className={s.stat({ kind: "points" })}>
        <GiSparkles className={s.statIcon()} /> {pointsLine}
      </span>
      <span className="opacity-30 hidden sm:inline">|</span>
      <span className={s.stat({ kind: "streak" })}>
        <GiCampfire className={s.statIcon()} /> {streakLine}
      </span>
      <GiTrophyCup className={s.trophy()} />
    </AppLink>
  );
}

/** The icon of the mode a press would switch to. */
export const OtherModeIcon = ({ mode }: { readonly mode: ColorMode }) =>
  match(mode)
    .with("light", () => <PiMoonStarsDuotone className="h-4 w-4" />)
    .with("dark", () => <PiSunDuotone className="h-4 w-4 text-gold" />)
    .exhaustive();
