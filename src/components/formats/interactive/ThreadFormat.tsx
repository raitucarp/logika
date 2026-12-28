"use client";

import React, { useState } from "react";
import { GiConversation } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { ICON_SIZES } from "@/components/ui/attributes";
import { container, coverImage, eyebrow, heading, surface } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { joinClassNames } from "@/lib/class-names";
import { NotionistAvatar } from "./NotionistAvatar";
import { ThreadPostItem } from "./ThreadParts";
import { thread as threadStyles } from "./ThreadFormat.styles";
import type { ThreadPost } from "@/data/schema/format-items";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.thread;
const AUTHOR_AVATAR_SIZE = "lg";
const CLASS_NAMES = {
  root: joinClassNames(container({ pad: "top" }), "max-w-2xl"),
  header: "mb-6 space-y-4",
  eyebrow: eyebrow({ tone: "secondary" }),
  title: heading({ level: "section", spacing: "normal" }),
  bannerFrame: surface({ padding: "frame", clip: true }),
  banner: coverImage({ height: "bannerSm", rounded: "2xl" }),
  thread: surface({ padding: "md" }),
  authorName: "text-base font-bold",
  authorMeta: "text-xs text-ink-muted",
  authorBio: "mt-1 text-xs text-ink-soft",
} as const;

type ThreadHeaderProps = Pick<TopicContent, "slug" | "title">;

function ThreadHeader({ slug, title }: ThreadHeaderProps) {
  const ornamentImage = topicOrnament(slug, "utas");
  return (
    <header className={CLASS_NAMES.header}>
      <div>
        <span className={CLASS_NAMES.eyebrow}>
          <GiConversation className={ICON_SIZES.md} /> {ui.eyebrow}
        </span>
        <h1 className={CLASS_NAMES.title}>{title}</h1>
      </div>
      <div className={CLASS_NAMES.bannerFrame}>
        <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
      </div>
    </header>
  );
}

/** Who writes the thread. */
const ThreadAuthor = ({ thread: { authorHandle, authorName, authorBio, timestamp } }: Pick<TopicContent, "thread">) => (
  <div className={threadStyles.author()}>
    <NotionistAvatar seed={authorHandle} alt={authorName} size={AUTHOR_AVATAR_SIZE} />
    <div>
      <div className={CLASS_NAMES.authorName}>{authorName}</div>
      <div className={CLASS_NAMES.authorMeta}>
        {authorHandle} · {timestamp}
      </div>
      <p className={CLASS_NAMES.authorBio}>{authorBio}</p>
    </div>
  </div>
);

interface ThreadFormatProps {
  readonly topic: TopicFor<"thread">;
}

/** The topic told as a thread of posts, which the reader can like. */
export function ThreadFormat({ topic: { slug, title, thread } }: ThreadFormatProps) {
  const { posts } = thread;
  const [likedPosts, setLikedPosts] = useState<Record<number, boolean>>({});
  const renderPost = (post: ThreadPost, postIndex: number) => {
    const { index } = post;
    const hasMore = postIndex < posts.length - 1;
    const isLiked = Boolean(likedPosts[index]);
    const toggleLike = () => {
      trackActivity(isLiked ? "unlike" : "like", { post_number: index });
      const updateLikedPosts = (liked: Record<number, boolean>) => ({ ...liked, [index]: !isLiked });
      setLikedPosts(updateLikedPosts);
    };
    return (
      <ThreadPostItem
        key={index}
        thread={thread}
        post={post}
        hasMore={hasMore}
        isLiked={isLiked}
        onToggleLike={toggleLike}
      />
    );
  };
  const postItems = map(posts, renderPost);

  return (
    <Article className={CLASS_NAMES.root}>
      <ThreadHeader slug={slug} title={title} />
      <Box className={CLASS_NAMES.thread}>
        <ThreadAuthor thread={thread} />
        <Box>{postItems}</Box>
      </Box>
    </Article>
  );
}
