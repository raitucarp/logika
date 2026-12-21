"use client";

import React from "react";
import { match } from "ts-pattern";
import type { IconType } from "react-icons";
import { GiTrophyCup, GiCampfire, GiSparkles } from "react-icons/gi";
import { PiSunDuotone, PiMoonStarsDuotone } from "react-icons/pi";
import { formatPointCount } from "@/lib/gamification/points";
import type { ColorMode } from "@/store/atoms";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { RouteIcon } from "@/components/navigation/RouteIcon";
import { siteHeader as siteHeaderStyles } from "../SiteHeader.styles";
import { map } from "lodash-es";

interface RenderNavigationLinkInput {
  href: string;
  label: string;
}

const { brand, headerNav: headerNavigation, headerActions } = navigationCopy;
const { rankTitlePrefix, pointsUnit, streakUnit } = headerActions;

const HOME_URL = "/";
const CLASS_NAMES = {
  navigationIcon: siteHeaderStyles.navigationIcon(),
  statistics: siteHeaderStyles.statistics({ className: GAMIFIED }),
  points: siteHeaderStyles.statistic({ kind: "points" }),
  streak: siteHeaderStyles.statistic({ kind: "streak" }),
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
  <span className={siteHeaderStyles.logoMark()}>
    <svg {...LOGO.canvas}>
      <circle {...LOGO.leftSet} />
      <circle {...LOGO.rightSet} />
    </svg>
  </span>
);

const BrandText = () => (
  <div className={siteHeaderStyles.brandText()}>
    <span className={siteHeaderStyles.brandName()}>{brand.name}</span>
    <span className={siteHeaderStyles.tagline()}>{brand.tagline}</span>
  </div>
);

/** The site's mark and name, linking home. */
export function BrandLink() {
  return (
    <AppLink href={HOME_URL} className={siteHeaderStyles.brand()}>
      <LogoMark />
      <BrandText />
    </AppLink>
  );
}

const renderNavigationLink = ({ href, label }: RenderNavigationLinkInput) => (
  <AppLink key={href} href={href} className={siteHeaderStyles.navigationLink()}>
    <RouteIcon href={href} className={CLASS_NAMES.navigationIcon} />
    {label}
  </AppLink>
);

/** The site's main pages as header links. */
export function HeaderNavigationLinks() {
  const navigationLinks = map(headerNavigation, renderNavigationLink);
  return <>{navigationLinks}</>;
}

interface HeaderStatisticsProps {
  readonly rankTitle: string;
  readonly totalXp: number;
  readonly streakDays: number;
}

interface StatisticProps {
  readonly icon: IconType;
  readonly line: string;
  readonly className: string;
}

/** One count in the header: its icon, then the number and unit. */
const Statistic = ({ icon: Icon, line, className }: StatisticProps) => (
  <span className={className}>
    <Icon className={siteHeaderStyles.statisticIcon()} /> {line}
  </span>
);

const StatisticsDivider = () => <span className={CLASS_NAMES.divider}>|</span>;

/** Points and streak, linking to the profile; the rank shows on hover. */
export function HeaderStatistics({ rankTitle, totalXp, streakDays }: HeaderStatisticsProps) {
  const rankHint = `${rankTitlePrefix}${rankTitle}`;
  const pointsLine = `${formatPointCount(totalXp)} ${pointsUnit}`;
  const streakLine = `${streakDays} ${streakUnit}`;
  return (
    <AppLink href={SITE_ROUTES.profile} className={CLASS_NAMES.statistics} title={rankHint}>
      <Statistic icon={GiSparkles} line={pointsLine} className={CLASS_NAMES.points} />
      <StatisticsDivider />
      <Statistic icon={GiCampfire} line={streakLine} className={CLASS_NAMES.streak} />
      <GiTrophyCup className={siteHeaderStyles.trophy()} />
    </AppLink>
  );
}

const whenLight = () => <PiMoonStarsDuotone className={ICON_SIZES.md} />;
const whenDark = () => <PiSunDuotone className={CLASS_NAMES.sunIcon} />;

interface OtherModeIconProps {
  readonly mode: ColorMode;
}

/** The icon of the mode a press would switch to. */
export const OtherModeIcon = ({ mode }: OtherModeIconProps) =>
  match(mode).with("light", whenLight).with("dark", whenDark).exhaustive();
