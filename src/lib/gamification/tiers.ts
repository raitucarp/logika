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
    check: (s) => s.completedKeys.filter((k) => k.startsWith("sfr-set-bas:")).length >= 5,
  },
  {
    id: "penjelajah-himpunan-bagian",
    name: "Arsitek Himpunan Kuasa",
    description: "Menjelajahi minimal 5 sudut pandang pada topik Himpunan Bagian & Kuasa.",
    tier: "Perunggu",
    icon: "Layers",
    check: (s) => s.completedKeys.filter((k) => k.startsWith("sfr-set-sub:")).length >= 5,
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
      s.challengesSolved.length >= 1 || s.completedKeys.some((k) => k.endsWith(":interaktif")),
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
