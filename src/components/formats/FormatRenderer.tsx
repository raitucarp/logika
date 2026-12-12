import React from "react";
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

export function FormatRenderer({ slug, topic }: { slug: FormatSlug; topic: TopicContent }) {
  switch (slug) {
    case "landing":
      return <LandingFormat topic={topic} />;
    case "interaktif":
      return <InteractiveLabFormat topic={topic} />;
    case "cerpen":
      return <ShortStoryFormat topic={topic} />;
    case "fabel":
      return <FabelFormat topic={topic} />;
    case "puisi":
      return <PoemFormat topic={topic} />;
    case "ayat":
      return <VerseFormat topic={topic} />;
    case "sokrates":
      return <SocraticFormat topic={topic} />;
    case "utas":
      return <ThreadFormat topic={topic} />;
    case "aforisme":
      return <AphorismFormat topic={topic} />;
    case "kesadaran":
      return <StreamOfConsciousnessFormat topic={topic} />;
    case "lagu":
      return <SongFormat topic={topic} />;
    case "rakit":
      return <AssemblyFormat topic={topic} />;
    case "imajinasi":
      return <GuidedImageryFormat topic={topic} />;
    case "animasi":
      return <RemotionMathFormat topic={topic} />;
    case "faq":
      return <FaqFormat topic={topic} />;
    case "pelajari":
      return <LearnMoreFormat topic={topic} />;
  }
}
