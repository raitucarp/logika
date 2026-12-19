"use client";

import React, { useState } from "react";
import { GiConversation } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { NotionistAvatar, ThreadPostItem } from "./ThreadParts";
import { thread as s } from "./ThreadFormat.styles";

const ui = formatsUi.thread;

export function ThreadFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, title, thread } = topic;
  const ornamentImage = topicOrnament(slug, "utas");
  const { authorHandle, authorName, authorBio, timestamp, posts } = thread;
  const [likedPosts, setLikedPosts] = useState<Record<number, boolean>>({});
  const postItems = posts.map((post, pIdx) => {
    const toggleLike = () => setLikedPosts((liked) => ({ ...liked, [post.index]: !liked[post.index] }));
    return (
      <ThreadPostItem
        key={post.index}
        thread={thread}
        post={post}
        hasMore={pIdx < posts.length - 1}
        isLiked={Boolean(likedPosts[post.index])}
        onToggleLike={toggleLike}
      />
    );
  });

  return (
    <article className={cn(container({ pad: "top" }), "max-w-2xl")}>
      <header className="mb-6 space-y-4">
        <div>
          <span className={eyebrow({ tone: "secondary" })}>
            <GiConversation className="h-4 w-4" /> {ui.eyebrow}
          </span>
          <h1 className={heading({ level: "section", spacing: "normal" })}>{title}</h1>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ornamentImage} alt={ui.imageAlt} className={coverImage({ height: "bannerSm", rounded: "2xl" })} />
        </div>
      </header>

      <div className={surface({ padding: "md" })}>
        <div className={s.author()}>
          <NotionistAvatar seed={authorHandle} alt={authorName} size="lg" />
          <div>
            <div className="text-base font-bold">{authorName}</div>
            <div className="text-xs text-ink-muted">
              {authorHandle} · {timestamp}
            </div>
            <p className="mt-1 text-xs text-ink-soft">{authorBio}</p>
          </div>
        </div>

        <div>{postItems}</div>
      </div>
    </article>
  );
}
