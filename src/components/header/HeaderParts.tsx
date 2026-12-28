"use client";

import React from "react";
import { match } from "ts-pattern";
import { PiSunDuotone, PiMoonStarsDuotone } from "react-icons/pi";
import { formatPointCount } from "@/lib/gamification/points";
import type { ColorMode } from "@/store/atoms";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { MaskIcon, type MaskIconName } from "@/components/ui/MaskIcon";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { RouteIcon } from "@/components/navigation/RouteIcon";
import { siteHeader as siteHeaderStyles } from "../SiteHeader.styles";
import { map } from "lodash-es";
import { iconStyle } from "@/components/ui/recipes";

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
  sunIcon: iconStyle({ tone: "gold" }),
  statisticIcon: siteHeaderStyles.statisticIcon(),
  trophy: siteHeaderStyles.trophy(),
} as const;
/** The header counts repeat on every page, so their icons are CSS masks rather than inline paths. */
const POINTS_ICON = "sparkles";
const STREAK_ICON = "campfire";
const RANK_ICON = "trophy-cup";

/** The logo: two sets that overlap. */
/** The mark: "therefore" (∴) in three drops of ink, two premises below and the conclusion above. The view box hugs
 * the drops, as the header draws its own tile around them. */
const LOGO = {
  canvas: { viewBox: "10 9 44 42", className: ICON_SIZES.lg, "aria-hidden": true },
  conclusion: {
    d: "M40.31 18.18Q40.83 19.6 40.62 21.13Q40.42 22.66 39.5 23.89Q38.58 25.12 37.4 26.02Q36.23 26.92 34.85 27.46Q33.48 27.99 32.01 27.95Q30.54 27.9 29.14 27.44Q27.74 26.98 26.45 26.16Q25.16 25.34 24.4 23.99Q23.63 22.64 23.63 21.12Q23.63 19.6 23.94 18.19Q24.25 16.78 24.83 15.42Q25.4 14.07 26.52 13.05Q27.63 12.03 29.06 11.54Q30.49 11.06 32.01 11.01Q33.52 10.96 34.93 11.52Q36.34 12.09 37.33 13.19Q38.33 14.29 39.06 15.52Q39.8 16.76 40.31 18.18Z",
    className: "fill-[#b43a29] dark:fill-[#c9973a]",
  },
  leftPremise: {
    d: "M29.03 37.97Q29.17 39.5 28.84 40.96Q28.52 42.42 27.79 43.71Q27.05 45 25.87 45.88Q24.69 46.75 23.33 47.27Q21.96 47.8 20.46 48.02Q18.96 48.25 17.48 47.76Q16.01 47.28 15.01 46.11Q14 44.95 13.37 43.64Q12.74 42.33 12.35 40.91Q11.97 39.5 12.16 38.02Q12.36 36.54 13.12 35.24Q13.88 33.94 14.98 32.9Q16.09 31.86 17.53 31.36Q18.98 30.86 20.46 31.09Q21.94 31.31 23.28 31.85Q24.61 32.38 25.9 33.14Q27.18 33.9 28.04 35.17Q28.9 36.44 29.03 37.97Z",
    className: "fill-[#1f5c6e] dark:fill-[#f6f0e4]",
  },
  rightPremise: {
    d: "M51.82 38.02Q52 39.5 51.62 40.91Q51.25 42.32 50.65 43.66Q50.05 44.99 49.03 46.15Q48 47.3 46.52 47.75Q45.03 48.2 43.54 47.98Q42.04 47.76 40.67 47.27Q39.3 46.78 38.12 45.89Q36.94 45 36.21 43.71Q35.48 42.42 35.14 40.96Q34.8 39.5 34.94 37.97Q35.09 36.44 35.98 35.19Q36.87 33.94 38.14 33.17Q39.4 32.41 40.73 31.83Q42.05 31.26 43.54 31.04Q45.03 30.82 46.46 31.35Q47.9 31.88 49.01 32.91Q50.12 33.95 50.88 35.24Q51.65 36.54 51.82 38.02Z",
    className: "fill-[#1f5c6e] dark:fill-[#f6f0e4]",
  },
} as const;

const LogoMark = () => (
  <span className={siteHeaderStyles.logoMark()}>
    <svg {...LOGO.canvas}>
      <path {...LOGO.conclusion} />
      <path {...LOGO.leftPremise} />
      <path {...LOGO.rightPremise} />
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
  readonly icon: MaskIconName;
  readonly line: string;
  readonly className: string;
}

/** One count in the header: its icon, then the number and unit. */
const Statistic = ({ icon, line, className }: StatisticProps) => (
  <span className={className}>
    <MaskIcon name={icon} className={CLASS_NAMES.statisticIcon} /> {line}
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
      <Statistic icon={POINTS_ICON} line={pointsLine} className={CLASS_NAMES.points} />
      <StatisticsDivider />
      <Statistic icon={STREAK_ICON} line={streakLine} className={CLASS_NAMES.streak} />
      <MaskIcon name={RANK_ICON} className={CLASS_NAMES.trophy} />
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
