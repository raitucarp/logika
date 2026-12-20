import { cva } from "class-variance-authority";

export const siteHeader = {
  root: cva("sticky top-0 z-40 border-b border-line bg-canvas/88 backdrop-blur-md"),
  bar: cva("flex items-center justify-between gap-2.5 py-3"),
  cluster: cva("flex shrink-0 items-center gap-2"),
  /** Round hairline controls on the right (menu, theme toggle, appearance). */
  control: cva("flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-line bg-surface", {
    variants: {
      shape: {
        icon: "w-9 justify-center",
        label: "gap-1.5 whitespace-nowrap px-3 text-xs font-medium transition-colors",
      },
    },
    defaultVariants: { shape: "icon" },
  }),
  brand: cva("group flex shrink-0 items-center gap-2.5"),
  logoMark: cva(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-[135deg] from-primary to-secondary text-on-accent transition-transform group-hover:scale-105"
  ),
  /** On the narrowest phones only the mark shows; the name stays for screen readers. */
  brandText: cva("leading-tight whitespace-nowrap max-[389px]:sr-only"),
  brandName: cva("block font-display text-lg font-bold tracking-tight"),
  tagline: cva("hidden text-[10px] tracking-[0.14em] text-ink-muted xl:block"),
  /** The topic menu in it may shrink, so the bar never outgrows the screen. */
  nav: cva("hidden min-w-0 items-center gap-1.5 lg:flex"),
  navigationLink: cva(
    "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
  ),
  /** Small laptops have room for the words only. */
  navigationIcon: cva("hidden h-4 w-4 shrink-0 xl:block", {
    variants: { icon: { map: "text-primary", compass: "text-secondary" } },
  }),
  statistics: cva(
    "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold transition-transform hover:scale-[1.03] active:scale-[0.98]"
  ),
  statistic: cva("items-center gap-1 whitespace-nowrap", {
    variants: { kind: { points: "flex text-gold", streak: "hidden text-primary sm:flex" } },
  }),
  statisticIcon: cva("h-3.5 w-3.5 shrink-0"),
  trophy: cva("hidden h-3.5 w-3.5 shrink-0 text-secondary sm:inline"),
};
