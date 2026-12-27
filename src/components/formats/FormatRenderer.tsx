import React from "react";
import { match } from "ts-pattern";
import type { FormatSlug } from "@/data/catalog";
import { topicFor, type TopicContent } from "@/data/topic-schema";
import { LandingFormat } from "@/components/formats/LandingFormat";
import {
  LazyAssemblyFormat,
  LazyInteractiveLabFormat,
  LazyRemotionMathFormat,
} from "@/components/formats/lazy-formats";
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
  GuidedImageryFormat,
  FaqFormat,
  LearnMoreFormat,
} from "@/components/formats/InteractiveFormats";
import { GameFormat } from "@/components/formats/interactive/GameFormat";

interface FormatRendererProps {
  slug: FormatSlug;
  topic: TopicContent;
  /** The chapter of the topic, for the formats that load a chapter at a time. */
  chapterSlug: string;
}

/** Each format is given only its own text with the topic's identity, so its page sends no other format's text. */
export function FormatRenderer({ slug, topic, chapterSlug }: FormatRendererProps) {
  const landingTopic = topicFor(topic, "landing");
  const interactiveTopic = topicFor(topic, "interactive");
  const shortStoryTopic = topicFor(topic, "shortStory");
  const fabelTopic = topicFor(topic, "fabel");
  const poemTopic = topicFor(topic, "poem");
  const verseTopic = topicFor(topic, "verse");
  const socraticTopic = topicFor(topic, "socratic");
  const threadTopic = topicFor(topic, "thread");
  const aphorismsTopic = topicFor(topic, "aphorisms");
  const streamOfConsciousnessTopic = topicFor(topic, "streamOfConsciousness");
  const songTopic = topicFor(topic, "song");
  const assemblyTopic = topicFor(topic, "assembly");
  const guidedImageryTopic = topicFor(topic, "guidedImagery");
  const animationTopic = topicFor(topic, "animation");
  const faqTopic = topicFor(topic, "faq");
  const learnMoreTopic = topicFor(topic, "learnMore");
  const whenLanding = () => <LandingFormat topic={landingTopic} />;
  const whenInteraktif = () => <LazyInteractiveLabFormat topic={interactiveTopic} chapterSlug={chapterSlug} />;
  const whenCerpen = () => <ShortStoryFormat topic={shortStoryTopic} />;
  const whenFabel = () => <FabelFormat topic={fabelTopic} />;
  const whenPuisi = () => <PoemFormat topic={poemTopic} />;
  const whenAyat = () => <VerseFormat topic={verseTopic} />;
  const whenSokrates = () => <SocraticFormat topic={socraticTopic} />;
  const whenUtas = () => <ThreadFormat topic={threadTopic} />;
  const whenAforisme = () => <AphorismFormat topic={aphorismsTopic} />;
  const whenKesadaran = () => <StreamOfConsciousnessFormat topic={streamOfConsciousnessTopic} />;
  const whenLagu = () => <SongFormat topic={songTopic} />;
  const whenRakit = () => <LazyAssemblyFormat topic={assemblyTopic} />;
  const whenImajinasi = () => <GuidedImageryFormat topic={guidedImageryTopic} />;
  const whenAnimasi = () => <LazyRemotionMathFormat topic={animationTopic} />;
  const whenFaq = () => <FaqFormat topic={faqTopic} />;
  const whenPelajari = () => <LearnMoreFormat topic={learnMoreTopic} />;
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
