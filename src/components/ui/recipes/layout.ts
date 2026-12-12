import { cva } from "class-variance-authority";

/** Centered page column with responsive gutters. */
export const container = cva("mx-auto w-full px-4 sm:px-6", {
  variants: {
    width: {
      "3xl": "max-w-3xl",
      "4xl": "max-w-4xl",
      "5xl": "max-w-5xl",
      "6xl": "max-w-6xl",
      "7xl": "max-w-7xl",
    },
    pad: {
      none: "",
      top: "pt-10",
      topSm: "pt-8",
      page: "py-12",
      section: "py-16",
      toc: "py-10",
    },
  },
  defaultVariants: { width: "7xl", pad: "none" },
});

/** Full-height page frame (header + main + footer). */
export const pageShell = cva("min-h-screen flex flex-col");

/** Responsive cover image. */
export const coverImage = cva("w-full object-cover", {
  variants: {
    height: {
      fill: "h-full",
      xs: "h-32",
      sm: "h-36",
      md: "h-40",
      bannerSm: "h-36 sm:h-44",
      banner: "h-44 sm:h-52",
      lg: "h-48 sm:h-56",
      tall: "h-52",
      tallWide: "h-52 sm:h-56",
      xl: "h-56 sm:h-64",
      hero: "h-64 sm:h-72",
    },
    adaptive: { true: "art-adaptive", false: "" },
    rounded: { none: "", xl: "rounded-xl", "2xl": "rounded-2xl" },
  },
  defaultVariants: { height: "fill", adaptive: true, rounded: "none" },
});

/** Dark gradient scrim over images so overlaid text stays legible. */
export const imageScrim = cva("absolute inset-0 bg-gradient-to-t to-transparent", {
  variants: {
    strength: {
      soft: "from-black/65 via-transparent",
      medium: "from-black/70 via-black/30",
      strong: "from-black/92 via-black/72",
    },
  },
  defaultVariants: { strength: "soft" },
});

/** Hairline divider row at the bottom of cards. */
export const cardFooter = cva("flex items-center justify-between border-t border-line", {
  variants: {
    size: { sm: "pt-2 text-xs", md: "pt-3 text-sm" },
  },
  defaultVariants: { size: "md" },
});
