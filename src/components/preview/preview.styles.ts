import { cva } from "class-variance-authority";
import { callout, pill } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";

/** The looks of a preview topic: text in full, pictures still being painted. */
export const previewStyles = {
  /** The paper frame standing in for a picture; the slot's own size and rounding are added to it. */
  frame: cva("paper-inset relative isolate flex aspect-video items-center justify-center overflow-hidden"),
  /** The part's hero behind it, greyed and softly blurred so it reads as a sketch, not the finished picture. */
  standIn: cva("absolute inset-0 -z-10 h-full w-full scale-105 object-cover opacity-55 blur-[3px] grayscale"),
  caption: cva(
    joinClassNames(pill({ tone: "neutral", size: "sm", weight: "bold" }), "shadow-sm ring-1 ring-line backdrop-blur-xs")
  ),
  /** The small mark beside a preview topic in lists, menus and the footer. */
  badge: cva(
    joinClassNames(pill({ tone: "neutral", size: "xs", caps: true, weight: "bold" }), "shrink-0 align-middle")
  ),
  /** The thin strip at the top of a preview topic's pages. */
  notice: cva(joinClassNames(callout({ tone: "gold", size: "sm" }), "flex items-center gap-2 text-ink-soft")),
  noticeHolder: cva("mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6"),
  /** A preview topic's card keeps its link; its picture is the part's hero, greyed. */
  cardImage: cva("h-full w-full object-cover opacity-80 grayscale"),
  cardTag: cva(
    joinClassNames(pill({ tone: "onImageMuted", size: "xs", caps: true, weight: "bold" }), "absolute top-2.5 left-3")
  ),
};
