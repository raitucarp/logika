import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HomeHero } from "@/components/home/HomeHero";
import { HomePortalCards } from "@/components/home/HomePortalCards";
import { TopicExplorer } from "@/components/home/topics/TopicExplorer";
import { buildTopicCards, buildTopicScopes } from "@/components/home/topics/topicData";
import { pageShell } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import siteCopy from "@/data/copy/site.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { titleDefault, description } = siteCopy;
const { topicPartPrefix } = pagesCopy.home;
/** The topic explorer opens on set theory, the first part of the book. */
const INITIAL_TOPIC_SCOPE = "himpunan";

export const metadata = buildPageMetadata({
  title: titleDefault,
  description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const topicScopes = buildTopicScopes();
  const topicCards = buildTopicCards(topicPartPrefix);
  return (
    <div className={pageShell()}>
      <SiteHeader />

      <main className="flex-1">
        <HomeHero />

        <TopicExplorer scopes={topicScopes} cards={topicCards} initialScope={INITIAL_TOPIC_SCOPE} />

        <HomePortalCards />
      </main>
      <SiteFooter />
    </div>
  );
}
