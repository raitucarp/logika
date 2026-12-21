import React from "react";
import { PageFrame } from "@/components/PageFrame";
import { HomeHero } from "@/components/home/HomeHero";
import { HomePortalCards } from "@/components/home/HomePortalCards";
import { TopicExplorer } from "@/components/home/topics/TopicExplorer";
import { buildTopicCards, buildTopicScopes } from "@/components/home/topics/topicData";
import pagesCopy from "@/data/copy/pages.json";
import siteCopy from "@/data/copy/site.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { PageMain } from "@/components/ui/PageMain";

const { titleDefault, description } = siteCopy;
const { topicPartPrefix } = pagesCopy.home;
/** The topic explorer opens on set theory, the first part of the book. */
const INITIAL_TOPIC_SCOPE = "himpunan";
const MAIN_CLASS_NAME = "flex-1";

export const metadata = buildPageMetadata({
  title: titleDefault,
  description,
  path: SITE_ROUTES.home,
  absoluteTitle: true,
});

export default function HomePage() {
  const topicScopes = buildTopicScopes();
  const topicCards = buildTopicCards(topicPartPrefix);
  return (
    <PageFrame>
      <PageMain className={MAIN_CLASS_NAME}>
        <HomeHero />

        <TopicExplorer scopes={topicScopes} cards={topicCards} initialScope={INITIAL_TOPIC_SCOPE} />

        <HomePortalCards />
      </PageMain>
    </PageFrame>
  );
}
