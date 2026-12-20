import React from "react";
import { match } from "ts-pattern";
import type { FormatSlug } from "@/data/catalog";
import type { TopicContent } from "@/data/topic-schema";
import { LandingFormat } from "@/components/formats/LandingFormat";
import { InteractiveLabFormat } from "@/components/formats/InteractiveLabFormat";
import {
  ShortStoryFormat,
  FabelFormat,
  PoemFormat,
  VerseFormat,
  AphorismFormat,
  StreamOfConsciousnessFormat,
} from "@/components/formats/LiteraryFormats";
import {
  SocraticFormat,
  ThreadFormat,
  SongFormat,
  AssemblyFormat,
  GuidedImageryFormat,
  FaqFormat,
  LearnMoreFormat,
} from "@/components/formats/InteractiveFormats";
import { RemotionMathFormat } from "@/components/formats/RemotionMathFormat";
import { GameFormat } from "@/components/formats/interactive/GameFormat";

interface FormatRendererProps {
  slug: FormatSlug;
  topic: TopicContent;
}

export function FormatRenderer({ slug, topic }: FormatRendererProps) {
  const whenLanding = () => <LandingFormat topic={topic} />;
  const whenInteraktif = () => <InteractiveLabFormat topic={topic} />;
  const whenCerpen = () => <ShortStoryFormat topic={topic} />;
  const whenFabel = () => <FabelFormat topic={topic} />;
  const whenPuisi = () => <PoemFormat topic={topic} />;
  const whenAyat = () => <VerseFormat topic={topic} />;
  const whenSokrates = () => <SocraticFormat topic={topic} />;
  const whenUtas = () => <ThreadFormat topic={topic} />;
  const whenAforisme = () => <AphorismFormat topic={topic} />;
  const whenKesadaran = () => <StreamOfConsciousnessFormat topic={topic} />;
  const whenLagu = () => <SongFormat topic={topic} />;
  const whenRakit = () => <AssemblyFormat topic={topic} />;
  const whenImajinasi = () => <GuidedImageryFormat topic={topic} />;
  const whenAnimasi = () => <RemotionMathFormat topic={topic} />;
  const whenFaq = () => <FaqFormat topic={topic} />;
  const whenPelajari = () => <LearnMoreFormat topic={topic} />;
  const whenPermainan = () => <GameFormat topic={topic} />;
  return match(slug)
    .with("landing", whenLanding)
    .with("interaktif", whenInteraktif)
    .with("cerpen", whenCerpen)
    .with("fabel", whenFabel)
    .with("puisi", whenPuisi)
    .with("ayat", whenAyat)
    .with("sokrates", whenSokrates)
    .with("utas", whenUtas)
    .with("aforisme", whenAforisme)
    .with("kesadaran", whenKesadaran)
    .with("lagu", whenLagu)
    .with("rakit", whenRakit)
    .with("imajinasi", whenImajinasi)
    .with("animasi", whenAnimasi)
    .with("faq", whenFaq)
    .with("pelajari", whenPelajari)
    .with("permainan", whenPermainan)
    .exhaustive();
}
