import { cva } from "class-variance-authority";
import { fillTone, heading } from "@/components/ui/recipes";

export const realmAtlas = {
  root: cva("px-4 py-12 sm:px-6 lg:px-10 lg:py-16 2xl:px-16"),
  eyebrow: cva("text-xs font-bold uppercase tracking-[0.2em] text-secondary"),
  title: cva("mt-2 font-display text-3xl font-bold sm:text-4xl"),
  lead: cva("mt-3 text-base text-ink-soft"),
  grid: cva("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"),
  card: cva(
    "paper-card group flex cursor-pointer flex-col overflow-hidden rounded-2xl text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
    {
      variants: {
        live: { true: "", false: "" },
        // Unlayered .paper-card sets its own border colour, so the selected ring needs the important modifier.
        selected: { true: "border-gold! ring-2 ring-gold/60", false: "" },
      },
      defaultVariants: { live: false, selected: false },
    }
  ),
  media: cva("relative block h-36 overflow-hidden"),
  image: cva("art-adaptive h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]", {
    variants: { live: { true: "", false: "opacity-80 grayscale-[45%] sepia-[20%]" } },
    defaultVariants: { live: false },
  }),
  icon: cva("absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 shadow-md", {
    variants: {
      live: {
        true: "border-[#f6f0e4] bg-primary text-on-accent",
        false: fillTone({ tone: "parchmentLocked" }),
      },
    },
    defaultVariants: { live: false },
  }),
  body: cva("flex flex-1 flex-col gap-1 p-4"),
  meta: cva("flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  status: cva("inline-flex items-center gap-1 normal-case tracking-normal", {
    variants: { live: { true: "text-primary", false: "text-ink-muted" } },
    defaultVariants: { live: false },
  }),
  name: cva(heading({ level: "sub", className: "group-hover:text-primary" })),
  subject: cva("text-sm text-ink-soft"),
};
