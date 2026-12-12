import React from "react";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";

export function SectionCard({
  sec,
  fallbackImg,
}: {
  sec: SectionNode;
  fallbackImg: string;
}) {
  const cardImg = sec.heroImage || fallbackImg;
  if (sec.status !== "live") {
    return (
      <div
        className="rounded-2xl overflow-hidden opacity-65 flex flex-col"
        style={{ backgroundColor: "var(--bg-canvas)", border: "1px dashed var(--border-strong)" }}
      >
        <div className="relative h-32 overflow-hidden">
          <img src={cardImg} alt={sec.title} className="h-full w-full object-cover grayscale opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end justify-between p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/85">{sec.questName}</span>
            <GiPadlock className="h-4 w-4 text-white/80" />
          </div>
        </div>
        <div className="p-4 flex-1 flex flex-col justify-between gap-2">
          <div>
            <div className="font-display font-bold text-base">{sec.title}</div>
            <p className="text-xs mt-1 line-clamp-2" style={{ color: "var(--ink-muted)" }}>{sec.summary}</p>
          </div>
          <div className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>Segera hadir</div>
        </div>
      </div>
    );
  }

  return (
    <AppLink href={getSectionUrl(sec)} className="paper-card paper-card-interactive rounded-2xl overflow-hidden group flex flex-col">
      <div className="relative h-40 overflow-hidden">
        <img src={cardImg} alt={sec.title} className="h-full w-full object-cover art-adaptive" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          <GiSparkles className="h-3 w-3" /> {sec.questName}
        </span>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="font-display text-lg font-bold leading-snug">{sec.title}</div>
          <p className="text-xs mt-1.5 leading-relaxed line-clamp-3" style={{ color: "var(--ink-secondary)" }}>{sec.summary}</p>
        </div>
        <div className="flex items-center justify-between pt-2 border-t text-xs font-semibold" style={{ borderColor: "var(--border-hairline)", color: "var(--accent-primary)" }}>
          <span>Hingga {sec.estimatedTotalXp} Poin</span>
          <PiArrowRightBold className="h-4 w-4" />
        </div>
      </div>
    </AppLink>
  );
}
