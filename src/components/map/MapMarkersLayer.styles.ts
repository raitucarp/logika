import { cva } from "class-variance-authority";

export const mapMarkers = {
  routes: cva("pointer-events-none absolute inset-0 h-full w-full"),
  route: cva("", {
    variants: { active: { true: "stroke-primary/90", false: "stroke-ink-muted/48" } },
    defaultVariants: { active: false },
  }),
  marker: cva(
    "group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
  ),
  stack: cva("relative flex flex-col items-center"),
  ping: cva("absolute -inset-2 animate-ping rounded-full bg-primary opacity-35"),
  pin: cva(
    "relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-md transition-all sm:h-9 sm:w-9",
    {
      variants: {
        live: { true: "", false: "" },
        selected: { true: "", false: "" },
      },
      compoundVariants: [
        { live: true, selected: false, class: "border-white bg-primary text-white" },
        { live: true, selected: true, class: "border-gold bg-primary text-white" },
        { live: false, selected: true, class: "border-gold bg-secondary text-white" },
        { live: false, selected: false, class: "border-line-strong bg-surface text-ink" },
      ],
      defaultVariants: { live: false, selected: false },
    }
  ),
  order: cva("text-[11px] font-bold"),
  label: cva(
    "mt-1 whitespace-nowrap rounded-full border bg-surface/94 px-2 py-0.5 text-[10px] font-semibold shadow-xs",
    {
      variants: {
        live: { true: "", false: "" },
        selected: { true: "border-gold text-ink", false: "border-line" },
      },
      compoundVariants: [
        { live: true, selected: false, class: "text-ink" },
        { live: false, selected: false, class: "text-ink-soft" },
      ],
      defaultVariants: { live: false, selected: false },
    }
  ),
};
