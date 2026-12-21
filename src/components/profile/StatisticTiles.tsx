"use client";

import React from "react";
import { GiCampfire, GiShieldEchoes, GiSkills } from "react-icons/gi";
import { surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { formatPointCount } from "@/lib/gamification";
import type { OwnedCount } from "@/lib/skills/skill-tree";
import type { GamificationSnapshot } from "@/store/atoms";
import { rankBanner as rankBannerStyles } from "./RankBanner.styles";

const { rankBanner, skills: skillsCopy } = skilltreeCopy;
const TILE_LOOK = { variant: "inset", radius: "2xl", padding: "sm" } as const;
const CLASS_NAMES = {
  tiles: "grid grid-cols-2 gap-3",
  tile: surface({ ...TILE_LOOK, className: "text-center" }),
  wideTile: surface({ ...TILE_LOOK, className: "col-span-2 text-center" }),
  streakIcon: rankBannerStyles.statisticIcon({ tone: "primary" }),
  freezeIcon: rankBannerStyles.statisticIcon({ tone: "secondary" }),
  skillsIcon: rankBannerStyles.statisticIcon({ tone: "gold" }),
} as const;

interface StatisticTileProps {
  readonly icon: React.ReactNode;
  readonly value: number;
  readonly label: string;
  readonly className?: string;
}

const StatisticTile = ({ icon, value, label, className = CLASS_NAMES.tile }: StatisticTileProps) => (
  <div className={className}>
    {icon}
    <div className={rankBannerStyles.statisticValue()}>{value}</div>
    <div className={rankBannerStyles.statisticLabel()}>{label}</div>
  </div>
);

type StatisticTilesProps = Pick<GamificationSnapshot, "streakDays" | "streakFreezeAvailable"> & {
  readonly ownedSkills: OwnedCount;
};

interface TileRowProps {
  readonly children: React.ReactNode;
}

const TileRow = ({ children }: TileRowProps) => <div className={CLASS_NAMES.tiles}>{children}</div>;

/** The streak, the freezes left, and how many skills of the whole tree are proved. */
export function StatisticTiles({ streakDays, streakFreezeAvailable, ownedSkills }: StatisticTilesProps) {
  const { owned, total } = ownedSkills;
  const streakIcon = <GiCampfire className={CLASS_NAMES.streakIcon} />;
  const freezeIcon = <GiShieldEchoes className={CLASS_NAMES.freezeIcon} />;
  const skillsIcon = <GiSkills className={CLASS_NAMES.skillsIcon} />;
  // The total is known once the skill files have arrived; until then the label stands alone.
  const skillsLabel =
    total > 0
      ? `${skillsCopy.profileLabel} ${skillsCopy.profileOfTotal} ${formatPointCount(total)}`
      : skillsCopy.profileLabel;
  return (
    <TileRow>
      <StatisticTile icon={streakIcon} value={streakDays} label={rankBanner.streakLabel} />
      <StatisticTile icon={freezeIcon} value={streakFreezeAvailable} label={rankBanner.freezeLabel} />
      <StatisticTile icon={skillsIcon} value={owned} label={skillsLabel} className={CLASS_NAMES.wideTile} />
    </TileRow>
  );
}
