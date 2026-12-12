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

export function FormatRenderer({ slug, topic }: { slug: FormatSlug; topic: TopicContent }) {
  return match(slug)
    .with("landing", () => <LandingFormat topic={topic} />)
    .with("interaktif", () => <InteractiveLabFormat topic={topic} />)
    .with("cerpen", () => <ShortStoryFormat topic={topic} />)
    .with("fabel", () => <FabelFormat topic={topic} />)
    .with("puisi", () => <PoemFormat topic={topic} />)
    .with("ayat", () => <VerseFormat topic={topic} />)
    .with("sokrates", () => <SocraticFormat topic={topic} />)
    .with("utas", () => <ThreadFormat topic={topic} />)
    .with("aforisme", () => <AphorismFormat topic={topic} />)
    .with("kesadaran", () => <StreamOfConsciousnessFormat topic={topic} />)
    .with("lagu", () => <SongFormat topic={topic} />)
    .with("rakit", () => <AssemblyFormat topic={topic} />)
    .with("imajinasi", () => <GuidedImageryFormat topic={topic} />)
    .with("animasi", () => <RemotionMathFormat topic={topic} />)
    .with("faq", () => <FaqFormat topic={topic} />)
    .with("pelajari", () => <LearnMoreFormat topic={topic} />)
    .with("permainan", () => <GameFormat topic={topic} />)
    .exhaustive();
}
