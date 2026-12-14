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

export const metadata = buildPageMetadata({
  title: siteCopy.titleDefault,
  description: siteCopy.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />

      <main className="flex-1">
        <HomeHero />

        <TopicExplorer scopes={buildTopicScopes()} cards={buildTopicCards(pagesCopy.home.topicPartPrefix)} initialScope="himpunan" />

        <HomePortalCards />
      </main>
      <SiteFooter />
    </div>
  );
}
