import { cva } from "class-variance-authority";
import { fullOverlay } from "@/components/ui/recipes";

export const worldMap = {
  // The frame owns the camera variables; touch-action none hands every finger gesture to the map.
  frame: cva(
    "relative h-[78svh] min-h-[440px] w-full touch-none select-none overflow-hidden bg-[#cfdcd7] outline-none [--k:0.5] [--tx:0px] [--ty:0px] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:h-[76svh] lg:h-[calc(100svh-4.5rem)] lg:max-h-[1000px] [&:fullscreen]:h-svh [&:fullscreen]:max-h-none dark:bg-[#9fb3ad]",
    {
      variants: { dragging: { true: "cursor-grabbing", false: "cursor-grab" } },
      defaultVariants: { dragging: false },
    }
  ),
  world: cva(
    "absolute left-0 top-0 origin-top-left bg-size-[100%_100%] transition-opacity duration-500 [transform:translate3d(var(--tx),var(--ty),0)_scale(var(--k))] dark:brightness-[0.86]",
    {
      // While moving, the whole world is one GPU texture that is only scaled; at rest it is redrawn sharp.
      variants: {
        ready: { true: "opacity-100", false: "opacity-0" },
        moving: { true: "will-change-transform", false: "" },
      },
      defaultVariants: { ready: false, moving: false },
    }
  ),
  terrain: cva("pointer-events-none absolute inset-0 h-full w-full max-w-none", {
    variants: { resting: { true: "visible", false: "invisible" } },
  }),
  overlay: fullOverlay,
  // Paper vignette so the sea melts into the page edges.
  vignette: cva(
    "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(24,28,38,0.22))]"
  ),
  hint: cva(
    "pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#181c26]/82 px-4 py-2 text-center text-[13px] font-medium text-white shadow-lg transition-opacity duration-300",
    {
      variants: { shown: { true: "opacity-100", false: "opacity-0" } },
      defaultVariants: { shown: false },
    }
  ),
};

export const provinceLayer = {
  province: cva("cursor-pointer transition-[fill,stroke,stroke-width] duration-200", {
    variants: {
      live: { true: "fill-transparent hover:fill-[#b58124]/10", false: "fill-[url(#fog)] hover:opacity-80" },
      focus: {
        selected: "stroke-[#b58124] [stroke-width:3]",
        hovered: "stroke-[#b58124]/80 [stroke-width:2]",
        none: "stroke-transparent [stroke-width:0]",
      },
    },
    defaultVariants: { live: false, focus: "none" },
  }),
  route: cva("pointer-events-none fill-none", {
    variants: {
      open: {
        true: "[stroke-width:2.4]",
        false: "stroke-[#5b5346]/45 [stroke-dasharray:3_7] [stroke-width:1.6]",
      },
      sea: { true: "", false: "" },
    },
    // Open land roads are soga red dashes; open sea lanes are nila dots.
    compoundVariants: [
      { open: true, sea: false, class: "stroke-[#b83b2a] [stroke-dasharray:7_6]" },
      { open: true, sea: true, class: "stroke-[#1f5c6e] [stroke-dasharray:2_6]" },
    ],
    defaultVariants: { open: false, sea: false },
  }),
};
