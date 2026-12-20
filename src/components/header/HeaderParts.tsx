"use client";

import React from "react";
import { match } from "ts-pattern";
import { GiCompass, GiTreasureMap, GiTrophyCup, GiCampfire, GiSparkles } from "react-icons/gi";
import { PiSunDuotone, PiMoonStarsDuotone } from "react-icons/pi";
import { formatPointCount } from "@/lib/gamification/points";
import type { ColorMode } from "@/store/atoms";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { siteHeader as s } from "../SiteHeader.styles";

const { brand, headerNav, headerActions } = navCopy;
const { rankTitlePrefix, pointsUnit, streakUnit } = headerActions;

const HOME_URL = "/";
const CLASS_NAMES = {
  mapIcon: s.navIcon({ icon: "map" }),
  compassIcon: s.navIcon({ icon: "compass" }),
  stats: s.stats({ className: GAMIFIED }),
  points: s.stat({ kind: "points" }),
  streak: s.stat({ kind: "streak" }),
  divider: "opacity-30 hidden sm:inline",
  sunIcon: "h-4 w-4 text-gold",
} as const;

/** The logo: two sets that overlap. */
const LOGO = {
  canvas: { viewBox: "0 0 32 32", className: ICON_SIZES.lg, fill: "none" },
  leftSet: { cx: "12.5", cy: "16", r: "7.5", stroke: "currentColor", strokeWidth: "2.2" },
  rightSet: { cx: "19.5", cy: "16", r: "7.5", stroke: "rgba(255,255,255,0.75)", strokeWidth: "2.2" },
} as const;

const LogoMark = () => (
  <span className={s.logoMark()}>
    <svg {...LOGO.canvas}>
      <circle {...LOGO.leftSet} />
      <circle {...LOGO.rightSet} />
    </svg>
  </span>
);

const BrandText = () => (
  <div className={s.brandText()}>
    <span className={s.brandName()}>{brand.name}</span>
    <span className={s.tagline()}>{brand.tagline}</span>
  </div>
);

/** The site's mark and name, linking home. */
export function BrandLink() {
  return (
    <AppLink href={HOME_URL} className={s.brand()}>
      <LogoMark />
      <BrandText />
    </AppLink>
  );
}

/** The icon a header link carries, if any. */
const NavIcon = ({ icon }: { readonly icon: string }) =>
  match(icon)
    .with("map", () => <GiTreasureMap className={CLASS_NAMES.mapIcon} />)
    .with("compass", () => <GiCompass className={CLASS_NAMES.compassIcon} />)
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
    <AppLink href={SITE_ROUTES.profile} className={CLASS_NAMES.stats} title={rankHint}>
      <span className={CLASS_NAMES.points}>
        <GiSparkles className={s.statIcon()} /> {pointsLine}
      </span>
      <span className={CLASS_NAMES.divider}>|</span>
      <span className={CLASS_NAMES.streak}>
        <GiCampfire className={s.statIcon()} /> {streakLine}
      </span>
      <GiTrophyCup className={s.trophy()} />
    </AppLink>
  );
}

/** The icon of the mode a press would switch to. */
export const OtherModeIcon = ({ mode }: { readonly mode: ColorMode }) =>
  match(mode)
    .with("light", () => <PiMoonStarsDuotone className={ICON_SIZES.md} />)
    .with("dark", () => <PiSunDuotone className={CLASS_NAMES.sunIcon} />)
    .exhaustive();
