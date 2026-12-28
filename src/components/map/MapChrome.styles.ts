import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

/** Parchment panels laid over the map; fixed paper colours, since the map is paper in both themes. */
const parchment =
  "border border-[#b58124]/45 bg-[#f8f2e4]/94 text-[#181c26] shadow-[0_10px_30px_rgba(24,28,38,0.18)] backdrop-blur-sm";

export const mapChrome = {
  cartouche: cva(
    `pointer-events-none absolute left-3 top-3 z-20 max-w-[min(23rem,calc(100%-5.5rem))] rounded-2xl px-4 py-3 sm:left-5 sm:top-5 sm:px-5 sm:py-4 ${parchment}`
  ),
  eyebrow: cva("text-[12px] font-bold uppercase tracking-[0.2em] text-[#825d1a]"),
  title: cva("mt-0.5 font-display text-2xl font-bold leading-tight sm:text-3xl"),
  lead: cva("mt-2 hidden text-[13px] leading-relaxed text-[#3d3a33] sm:block"),
  rule: cva("mt-2 h-px w-full bg-linear-to-r from-[#b58124]/70 via-[#b58124]/25 to-transparent"),
  controls: cva("absolute right-3 top-3 z-20 flex flex-col gap-1.5 sm:right-5 sm:top-5"),
  control: cva(
    `flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-[#efe3c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b58124] ${parchment}`
  ),
  legend: cva(
    `pointer-events-none absolute bottom-5 right-5 z-20 hidden flex-col gap-1.5 rounded-xl px-3.5 py-2.5 text-[12px] lg:flex ${parchment}`
  ),
  legendRow: cva(flexBox()),
  legendLive: cva("h-3.5 w-3.5 rounded-full border-2 border-[#f6f0e4] bg-primary shadow-sm"),
  legendLocked: cva("h-3.5 w-3.5 rounded-full border-2 border-dashed border-[#8a7f6c] bg-[#efe8d8]"),
  legendRoute: cva("h-0 w-5 border-t-2 border-dashed border-[#b83b2a]"),
};
