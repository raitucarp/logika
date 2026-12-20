import { cva } from "class-variance-authority";

/** Anchors a marker to world point (--x, --y) under the current camera, without scaling it. */
const anchored =
  "absolute left-0 top-0 [transform:translate3d(calc(var(--tx)+var(--x)*var(--k)),calc(var(--ty)+var(--y)*var(--k)),0)]";

export const mapMarkers = {
  layer: cva("pointer-events-none absolute inset-0 overflow-hidden"),
  anchor: cva(anchored),
  medallion: cva(
    "pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-[transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b58124]/60",
    {
      variants: {
        live: {
          true: "h-12 w-12 border-2 border-[#f6f0e4] bg-primary text-on-accent shadow-[0_6px_18px_rgba(24,28,38,0.35)]",
          false:
            "h-10 w-10 border-2 border-dashed border-[#8a7f6c] bg-[#efe8d8] text-[#6b6253] shadow-[0_3px_10px_rgba(24,28,38,0.18)]",
        },
        selected: { true: "scale-[1.14] ring-4 ring-[#b58124]/70", false: "hover:scale-110" },
      },
      defaultVariants: { live: false, selected: false },
    }
  ),
  halo: cva("pointer-events-none absolute -inset-2 animate-ping rounded-full bg-primary/30 [animation-duration:2.4s]"),
  ring: cva("pointer-events-none absolute -inset-[7px] -rotate-90"),
  stage: cva(
    "absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-[#f6f0e4] bg-[#181c26] px-1 text-[12px] font-bold leading-none text-[#f6f0e4]"
  ),
  label: cva(
    "pointer-events-auto absolute top-7 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[13px] font-semibold shadow-sm transition-opacity duration-200",
    {
      variants: {
        live: {
          true: "border-[#b58124]/60 bg-[#fbf6ea] text-[#181c26]",
          false: "border-[#cfc4ad] bg-[#f4eee1]/92 text-[#5b5346]",
        },
        shown: { true: "opacity-100", false: "pointer-events-none opacity-0" },
      },
      defaultVariants: { live: false, shown: true },
    }
  ),
  sea: cva(
    "absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-literary text-[13px] uppercase italic tracking-[0.22em] text-[#1f5c6e]/85 transition-opacity duration-300 [text-shadow:0_0_6px_#dce4df,0_0_2px_#dce4df]",
    {
      variants: { shown: { true: "opacity-100", false: "opacity-0" } },
      defaultVariants: { shown: true },
    }
  ),
};
