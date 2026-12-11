import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { OPENLOGIC_PARTS, getPartBySlug, getSectionUrl } from "@/data/catalog";

export function generateStaticParams() {
  return OPENLOGIC_PARTS.filter((p) => p.status === "live").map((p) => ({
    part: p.slug,
  }));
}

export default async function PartHubPage({
  params,
}: {
  params: Promise<{ part: string }>;
}) {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  if (!part) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 space-y-10">
        <header className="paper-card ambient-surface-gradient rounded-[2rem] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              Tahap {String(part.order).padStart(2, "0")} · {part.realmName}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold">{part.title}</h1>
            <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {part.description}
            </p>
          </div>
          {part.heroImage && (
            <div className="lg:col-span-5">
              <img
                src={part.heroImage}
                alt={part.title}
                className="w-full h-52 object-cover rounded-2xl art-adaptive shadow-md"
              />
            </div>
          )}
        </header>

        <div className="space-y-8">
          {part.chapters.map((chap, cIdx) => (
            <section key={chap.id} className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono-code font-bold uppercase" style={{ color: "var(--accent-secondary)" }}>
                    Bab {cIdx + 1}
                  </span>
                  <h2 className="font-display text-2xl font-bold mt-0.5">{chap.title}</h2>
                </div>
                <span className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>
                  {chap.status === "live" ? "Terbuka" : "Segera Hadir"}
                </span>
              </div>
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                {chap.description}
              </p>

              {chap.sections.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {chap.sections.map((sec) => {
                    const live = sec.status === "live";
                    const cardImg = sec.heroImage || part.heroImage || "/images/site/part-sfr-hero.webp";
                    if (!live) {
                      return (
                        <div
                          key={sec.id}
                          className="rounded-2xl overflow-hidden opacity-65 flex flex-col"
                          style={{
                            backgroundColor: "var(--bg-canvas)",
                            border: "1px dashed var(--border-strong)",
                          }}
                        >
                          <div className="relative h-32 overflow-hidden">
                            <img
                              src={cardImg}
                              alt={sec.title}
                              className="h-full w-full object-cover grayscale opacity-55"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end justify-between p-3">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                                {sec.questName}
                              </span>
                              <GiPadlock className="h-4 w-4 text-white/80" />
                            </div>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                            <div>
                              <div className="font-display font-bold text-base">{sec.title}</div>
                              <p className="text-xs mt-1 line-clamp-2" style={{ color: "var(--ink-muted)" }}>
                                {sec.summary}
                              </p>
                            </div>
                            <div className="text-[11px] font-medium" style={{ color: "var(--ink-muted)" }}>
                              Segera hadir
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <Link
                        key={sec.id}
                        href={getSectionUrl(sec)}
                        className="paper-card paper-card-interactive rounded-2xl overflow-hidden group flex flex-col"
                      >
                        <div className="relative h-40 overflow-hidden">
                          <img
                            src={cardImg}
                            alt={sec.title}
                            className="h-full w-full object-cover art-adaptive"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                            <GiSparkles className="h-3 w-3" /> {sec.questName}
                          </span>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="font-display text-lg font-bold leading-snug">{sec.title}</div>
                            <p className="text-xs mt-1.5 leading-relaxed line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
                              {sec.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t text-xs font-semibold" style={{ borderColor: "var(--border-hairline)", color: "var(--accent-primary)" }}>
                            <span>Hingga {sec.estimatedTotalXp} Poin</span>
                            <PiArrowRightBold className="h-4 w-4" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
