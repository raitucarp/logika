import { db } from "./db";
import type { GamificationSnapshot } from "@/store/atoms";
import { FORMAT_SEQUENCE } from "@/data/catalog";

export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  emblem: string;
}

export const RANK_TIERS: RankTier[] = [
  { level: 1, title: "Pengembara Kata", minXp: 0, emblem: "I" },
  { level: 2, title: "Perangkai Himpunan", minXp: 120, emblem: "II" },
  { level: 3, title: "Penjaga Batas", minXp: 300, emblem: "III" },
  { level: 4, title: "Juru Analogi", minXp: 550, emblem: "IV" },
  { level: 5, title: "Pujangga Aksioma", minXp: 900, emblem: "V" },
  { level: 6, title: "Arsitek Semesta", minXp: 1350, emblem: "VI" },
  { level: 7, title: "Begawan Logika", minXp: 1850, emblem: "VII" },
];

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  tier: "Perunggu" | "Perak" | "Emas";
  icon: string;
  check: (snap: GamificationSnapshot) => boolean;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "langkah-pertama",
    name: "Langkah Pertama",
    description: "Menyelesaikan bacaan atau kegiatan pertama Anda di Logika.",
    tier: "Perunggu",
    icon: "Compass",
    check: (s) => s.completedKeys.length >= 1,
  },
  {
    id: "penjelajah-ekstensionalitas",
    name: "Penjaga Isi Setara",
    description: "Menjelajahi minimal 5 sudut pandang pada topik Ekstensionalitas.",
    tier: "Perunggu",
    icon: "Scale",
    check: (s) =>
      s.completedKeys.filter((k) => k.startsWith("sfr-set-bas:")).length >= 5,
  },
  {
    id: "penjelajah-himpunan-bagian",
    name: "Arsitek Himpunan Kuasa",
    description: "Menjelajahi minimal 5 sudut pandang pada topik Himpunan Bagian & Kuasa.",
    tier: "Perunggu",
    icon: "Layers",
    check: (s) =>
      s.completedKeys.filter((k) => k.startsWith("sfr-set-sub:")).length >= 5,
  },
  {
    id: "pembaca-sastra",
    name: "Pecinta Kisah & Sajak",
    description: "Membaca Cerita Pendek, Dongeng Bergambar, dan Puisi pada satu topik.",
    tier: "Perak",
    icon: "BookOpen",
    check: (s) =>
      s.completedKeys.some((k) => k.endsWith(":cerpen")) &&
      s.completedKeys.some((k) => k.endsWith(":fabel")) &&
      s.completedKeys.some((k) => k.endsWith(":puisi")),
  },
  {
    id: "ilmuwan-interaktif",
    name: "Penguji Langsung",
    description: "Menuntaskan eksperimen di Ruang Main atau Panduan Rakit.",
    tier: "Perak",
    icon: "Gamepad2",
    check: (s) =>
      s.challengesSolved.length >= 1 ||
      s.completedKeys.some((k) => k.endsWith(":interaktif")),
  },
  {
    id: "dialektika-sokrates",
    name: "Sahabat Berbincang",
    description: "Menyelesaikan Bincang Sokrates hingga akhir percakapan.",
    tier: "Perak",
    icon: "MessagesSquare",
    check: (s) => s.completedKeys.some((k) => k.endsWith(":sokrates")),
  },
  {
    id: "sinematografer-bukti",
    name: "Penyaksi Visual",
    description: "Menyelesaikan halaman Animasi Visual dan Bayangan Terpandu.",
    tier: "Perak",
    icon: "PlayCircle",
    check: (s) =>
      s.completedKeys.some((k) => k.endsWith(":animasi")) &&
      s.completedKeys.some((k) => k.endsWith(":imajinasi")),
  },
  {
    id: "tuntas-ekstensionalitas",
    name: "Empu Ekstensionalitas",
    description: "Menuntaskan seluruh perjalanan topik Ekstensionalitas.",
    tier: "Emas",
    icon: "Crown",
    check: (s) =>
      s.completedKeys.filter((k) => k.startsWith("sfr-set-bas:")).length >=
      FORMAT_SEQUENCE.length,
  },
  {
    id: "kolektor-seribu",
    name: "Seribu Percikan Nalar",
    description: "Mengumpulkan total 1.000 Poin di sepanjang perjalanan belajar.",
    tier: "Emas",
    icon: "Flame",
    check: (s) => s.totalXp >= 1000,
  },
];

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPct: number;
} {
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  if (!next) return { current, next: null, progressPct: 100 };
  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    current,
    next,
    progressPct: Math.min(100, Math.max(0, Math.round((gained / span) * 100))),
  };
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function computeUpdatedStreak(
  lastActive: string,
  currentStreak: number,
  freezes: number
): { streakDays: number; streakFreezeAvailable: number } {
  const today = getTodayIso();
  if (!lastActive) {
    return { streakDays: 1, streakFreezeAvailable: freezes };
  }
  if (lastActive === today) {
    return { streakDays: Math.max(1, currentStreak), streakFreezeAvailable: freezes };
  }
  const diffDays = Math.round(
    (new Date(today).getTime() - new Date(lastActive).getTime()) / 86_400_000
  );
  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, streakFreezeAvailable: freezes };
  }
  if (diffDays === 2 && freezes > 0) {
    return { streakDays: currentStreak + 1, streakFreezeAvailable: freezes - 1 };
  }
  return { streakDays: 1, streakFreezeAvailable: freezes };
}

export async function loadGamificationSnapshot(): Promise<GamificationSnapshot> {
  if (!db) {
    return {
      hydrated: true,
      totalXp: 0,
      streakDays: 0,
      lastActiveDate: "",
      streakFreezeAvailable: 1,
      completedKeys: [],
      unlockedBadges: [],
      challengesSolved: [],
    };
  }

  try {
    const [meta, completed] = await Promise.all([
      db.learnerMeta.get("profile"),
      db.completedPages.toArray(),
    ]);
    return {
      hydrated: true,
      totalXp: meta?.totalXp ?? 0,
      streakDays: meta?.streakDays ?? 0,
      lastActiveDate: meta?.lastActiveDate ?? "",
      streakFreezeAvailable: meta?.streakFreezeAvailable ?? 1,
      completedKeys: completed.map((c) => c.key),
      unlockedBadges: meta?.unlockedBadges ?? [],
      challengesSolved: meta?.interactiveChallengesSolved ?? [],
    };
  } catch {
    return {
      hydrated: true,
      totalXp: 0,
      streakDays: 0,
      lastActiveDate: "",
      streakFreezeAvailable: 1,
      completedKeys: [],
      unlockedBadges: [],
      challengesSolved: [],
    };
  }
}

export async function recordFormatCompletion(
  current: GamificationSnapshot,
  sectionId: string,
  formatSlug: string,
  xp: number
): Promise<{
  snapshot: GamificationSnapshot;
  newlyEarnedXp: number;
  newBadges: BadgeDefinition[];
}> {
  const key = `${sectionId}:${formatSlug}`;
  if (current.completedKeys.includes(key)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] };
  }

  const today = getTodayIso();
  const { streakDays, streakFreezeAvailable } = computeUpdatedStreak(
    current.lastActiveDate,
    current.streakDays,
    current.streakFreezeAvailable
  );

  const nextSnap: GamificationSnapshot = {
    ...current,
    hydrated: true,
    totalXp: current.totalXp + xp,
    streakDays,
    lastActiveDate: today,
    streakFreezeAvailable,
    completedKeys: [...current.completedKeys, key],
  };

  const newBadges: BadgeDefinition[] = [];
  for (const badge of BADGE_DEFINITIONS) {
    if (!nextSnap.unlockedBadges.includes(badge.id) && badge.check(nextSnap)) {
      nextSnap.unlockedBadges = [...nextSnap.unlockedBadges, badge.id];
      newBadges.push(badge);
    }
  }

  if (db) {
    await db.completedPages.put({
      key,
      sectionId,
      formatSlug,
      xpAwarded: xp,
      completedAt: new Date().toISOString(),
    });
    await db.learnerMeta.put({
      id: "profile",
      totalXp: nextSnap.totalXp,
      streakDays: nextSnap.streakDays,
      lastActiveDate: nextSnap.lastActiveDate,
      streakFreezeAvailable: nextSnap.streakFreezeAvailable,
      unlockedBadges: nextSnap.unlockedBadges,
      interactiveChallengesSolved: nextSnap.challengesSolved,
    });
    await db.activityLogs.add({
      action: `Menuntaskan ${sectionId} (${formatSlug})`,
      xp,
      createdAt: new Date().toISOString(),
    });
  }

  return { snapshot: nextSnap, newlyEarnedXp: xp, newBadges };
}

export async function recordChallengeSolved(
  current: GamificationSnapshot,
  challengeId: string,
  xp: number
): Promise<{
  snapshot: GamificationSnapshot;
  newlyEarnedXp: number;
  newBadges: BadgeDefinition[];
}> {
  if (current.challengesSolved.includes(challengeId)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] };
  }

  const today = getTodayIso();
  const { streakDays, streakFreezeAvailable } = computeUpdatedStreak(
    current.lastActiveDate,
    current.streakDays,
    current.streakFreezeAvailable
  );

  const nextSnap: GamificationSnapshot = {
    ...current,
    hydrated: true,
    totalXp: current.totalXp + xp,
    streakDays,
    lastActiveDate: today,
    streakFreezeAvailable,
    challengesSolved: [...current.challengesSolved, challengeId],
  };

  const newBadges: BadgeDefinition[] = [];
  for (const badge of BADGE_DEFINITIONS) {
    if (!nextSnap.unlockedBadges.includes(badge.id) && badge.check(nextSnap)) {
      nextSnap.unlockedBadges = [...nextSnap.unlockedBadges, badge.id];
      newBadges.push(badge);
    }
  }

  if (db) {
    await db.learnerMeta.put({
      id: "profile",
      totalXp: nextSnap.totalXp,
      streakDays: nextSnap.streakDays,
      lastActiveDate: nextSnap.lastActiveDate,
      streakFreezeAvailable: nextSnap.streakFreezeAvailable,
      unlockedBadges: nextSnap.unlockedBadges,
      interactiveChallengesSolved: nextSnap.challengesSolved,
    });
  }

  return { snapshot: nextSnap, newlyEarnedXp: xp, newBadges };
}

export async function exportProgressJson(): Promise<string> {
  const snap = await loadGamificationSnapshot();
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: snap,
    },
    null,
    2
  );
}

export async function importProgressJson(raw: string): Promise<GamificationSnapshot> {
  const parsed = JSON.parse(raw);
  const data = parsed.data as GamificationSnapshot;
  if (!data || typeof data.totalXp !== "number") {
    throw new Error("Format berkas progres tidak valid.");
  }
  if (db) {
    await db.learnerMeta.put({
      id: "profile",
      totalXp: data.totalXp,
      streakDays: data.streakDays ?? 1,
      lastActiveDate: data.lastActiveDate ?? getTodayIso(),
      streakFreezeAvailable: data.streakFreezeAvailable ?? 1,
      unlockedBadges: data.unlockedBadges ?? [],
      interactiveChallengesSolved: data.challengesSolved ?? [],
    });
    for (const key of data.completedKeys ?? []) {
      const [sectionId, formatSlug] = key.split(":");
      if (sectionId && formatSlug) {
        await db.completedPages.put({
          key,
          sectionId,
          formatSlug,
          xpAwarded: 40,
          completedAt: new Date().toISOString(),
        });
      }
    }
  }
  return loadGamificationSnapshot();
}
