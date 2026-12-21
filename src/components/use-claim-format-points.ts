import { useAtom, useSetAtom } from "jotai";
import { type FormatDefinition, type SectionNode } from "@/data/catalog";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordFormatCompletion } from "@/lib/gamification";
import { includes } from "lodash-es";

/** Marks the format done once, saves the new progress and shows the reward toast. */
export function useClaimFormatPoints(section: SectionNode, format: FormatDefinition) {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const { id: sectionId, title: sectionTitle } = section;
  const { slug: formatSlug, title: formatTitle } = format;
  const isCompleted = includes(gamification.completedKeys, `${sectionId}:${formatSlug}`);

  const claimPoints = async () => {
    if (isCompleted) return;
    const { snapshot, newlyEarnedXp, newBadges } = await recordFormatCompletion(gamification, sectionId, formatSlug);
    setGamification(snapshot);
    const hasEarnedPoints = newlyEarnedXp > 0;
    if (!hasEarnedPoints) return;
    const [firstNewBadge] = newBadges;
    const rewardToast = {
      id: Date.now(),
      title: `${formatTitle} — ${sectionTitle}`,
      xp: newlyEarnedXp,
      badgeName: firstNewBadge?.name,
    };
    setToast(rewardToast);
  };
  return { isCompleted, claimPoints };
}
