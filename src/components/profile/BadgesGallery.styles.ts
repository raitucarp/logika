import { cva } from "class-variance-authority";

/** Dark glass behind badge chips while a badge is still locked. */
const lockedGlass = "bg-[rgba(18,16,14,0.78)]";

export const badgesGallery = {
  header: cva("mb-5 flex items-center gap-2"),
  grid: cva("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"),
  /** `.paper-card` is unlayered CSS, so the gold border override needs `!`. */
  card: cva("paper-card flex flex-col overflow-hidden rounded-3xl transition-all", {
    variants: { unlocked: { true: "border-gold!", false: "" } },
    defaultVariants: { unlocked: false },
  }),
  media: cva("relative aspect-video overflow-hidden border-b border-line bg-[#F6F0E4]"),
  image: cva("art-adaptive h-full w-full object-contain p-2", {
    variants: { unlocked: { true: "", false: "opacity-80 grayscale-[45%]" } },
    defaultVariants: { unlocked: false },
  }),
  tier: cva(
    "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs",
    {
      variants: {
        unlocked: { true: "bg-gold text-[#1a1715]", false: `${lockedGlass} text-[#f6f0e4]` },
      },
      defaultVariants: { unlocked: false },
    }
  ),
  state: cva(
    "absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-white backdrop-blur-xs",
    {
      variants: { unlocked: { true: "bg-secondary", false: lockedGlass } },
      defaultVariants: { unlocked: false },
    }
  ),
  body: cva("flex flex-1 flex-col justify-between p-4"),
};
