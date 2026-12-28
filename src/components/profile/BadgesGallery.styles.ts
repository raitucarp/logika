import { cva } from "class-variance-authority";
import { text } from "@/components/ui/recipes";

/** Dark glass behind badge chips while a badge is still locked. */
const lockedGlass = "bg-[rgba(18,16,14,0.78)] text-[#f6f0e4]";

/** One colour per rarity, from plain to legendary. */
const RARITY_TONE = {
  umum: "bg-[#e7e0d2] text-[#4d4a50]",
  "tak-biasa": "bg-[#2f7d5b] text-white",
  langka: "bg-[#1f5c9e] text-white",
  epik: "bg-[#7a3aa8] text-white",
  legendaris: "bg-gradient-to-r from-[#b58124] to-[#e0a63a] text-[#1a1715]",
} as const;

export const badgesGallery = {
  header: cva("mb-2 flex flex-wrap items-center gap-2"),
  tabs: cva("mb-5 mt-4 flex flex-wrap gap-1.5"),
  categoryLead: cva("mb-4 text-sm text-ink-muted"),
  grid: cva("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"),
  /** `.paper-card` is unlayered CSS, so the gold border override needs `!`. */
  card: cva("paper-card flex flex-col overflow-hidden rounded-3xl transition-all", {
    variants: {
      state: { earned: "border-gold!", open: "", waiting: "border-dashed! border-ink-muted/45!" },
    },
    defaultVariants: { state: "open" },
  }),
  media: cva("relative aspect-video overflow-hidden border-b border-line bg-[#F6F0E4]"),
  image: cva("art-adaptive h-full w-full object-contain p-2", {
    variants: {
      state: { earned: "", open: "opacity-80 grayscale-[45%]", waiting: "opacity-50 grayscale" },
      hidden: { true: "blur-md brightness-50", false: "" },
    },
    defaultVariants: { state: "open", hidden: false },
  }),
  rarity: cva(
    "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm",
    { variants: { rarity: RARITY_TONE }, defaultVariants: { rarity: "umum" } }
  ),
  state: cva(
    "absolute right-3 top-3 flex h-7 items-center gap-1 rounded-full px-2 text-[10px] font-bold uppercase tracking-wide backdrop-blur-xs",
    {
      variants: { state: { earned: "bg-secondary text-on-accent", open: lockedGlass, waiting: lockedGlass } },
      defaultVariants: { state: "open" },
    }
  ),
  body: cva("flex flex-1 flex-col justify-between gap-2 p-4"),
  scope: cva(text({ tone: "muted", size: "xs", leading: "none", weight: "semibold" })),
};
