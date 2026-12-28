"use client";

import React from "react";
import { compact } from "lodash-es";
import type { IconType } from "react-icons";
import { PiHeartFill, PiHeartDuotone, PiArrowsLeftRightBold, PiChatCircleDuotone } from "react-icons/pi";
import type { ThreadPost, TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { ThreadConnector, ThreadReplies, type FlatReply } from "./ThreadReplies";
import { NotionistAvatar } from "./NotionistAvatar";
import { thread as threadStyles } from "./ThreadFormat.styles";
import { Box, Paragraph } from "@/components/ui/Blocks";
import { flexBox } from "@/components/ui/recipes";

const CLASS_NAMES = {
  avatarColumn: flexBox({ direction: "column", gap: "none" }),
  body: "min-w-0 flex-1 pb-3",
  byline: "mb-1 flex items-center gap-2 text-xs",
  name: "font-bold",
  meta: "text-ink-muted",
  words: "whitespace-pre-line text-[15px] leading-relaxed",
  count: flexBox({ display: "inlineFlex", gap: "1.5" }),
} as const;
/** A post's formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

interface PostFormulaProps {
  readonly formula?: string;
}

function PostFormula({ formula }: PostFormulaProps) {
  if (!formula) return null;
  return (
    <div className={threadStyles.formula()}>
      <MathTex tex={formula} display={IS_DISPLAY_FORMULA} />
    </div>
  );
}

interface LikeButtonProps {
  readonly isLiked: boolean;
  readonly likes: string;
  readonly onToggle: () => void;
}

function LikeButton({ isLiked, likes, onToggle }: LikeButtonProps) {
  const HeartIcon = isLiked ? PiHeartFill : PiHeartDuotone;
  return (
    <button type={BUTTON_TYPE} onClick={onToggle} className={threadStyles.like({ liked: isLiked })}>
      <HeartIcon className={ICON_SIZES.sm} /> {likes}
    </button>
  );
}

interface PostCountProps {
  readonly Icon: IconType;
  readonly count: number | string;
}

const PostCount = ({ Icon, count }: PostCountProps) => (
  <span className={CLASS_NAMES.count}>
    <Icon className={ICON_SIZES.sm} /> {count}
  </span>
);

interface ThreadPostItemProps {
  readonly thread: TopicContent["thread"];
  readonly post: ThreadPost;
  readonly hasMore: boolean;
  readonly isLiked: boolean;
  readonly onToggleLike: () => void;
}

type PostBylineProps = Pick<ThreadPostItemProps, "thread" | "post">;

/** Who posted, and which post of the thread this is. */
const PostByline = ({ thread: { authorHandle, authorName, posts }, post }: PostBylineProps) => (
  <div className={CLASS_NAMES.byline}>
    <span className={CLASS_NAMES.name}>{authorName}</span>
    <span className={CLASS_NAMES.meta}>
      {authorHandle} · {post.index}/{posts.length}
    </span>
  </div>
);

/** One post of the thread, with the reply to it and the reply to that reply. */
export function ThreadPostItem({ thread, post, hasMore, isLiked, onToggleLike }: ThreadPostItemProps) {
  const { authorHandle, authorName } = thread;
  const { text: postText, formula, likes, reposts, reply } = post;
  const flatReplies: FlatReply[] = compact([
    reply && { ...reply, replyingTo: authorHandle },
    reply?.nestedReply && { ...reply.nestedReply, replyingTo: reply.handle },
  ]);
  const replyCount = flatReplies.length;
  const isFollowed = replyCount > 0 || hasMore;
  return (
    <Box className={threadStyles.post()}>
      <Box className={threadStyles.row()}>
        <Box className={CLASS_NAMES.avatarColumn}>
          <NotionistAvatar seed={authorHandle} alt={authorName} />
          <ThreadConnector isShown={isFollowed} />
        </Box>
        <Box className={CLASS_NAMES.body}>
          <PostByline thread={thread} post={post} />
          <Paragraph className={CLASS_NAMES.words}>
            <RichMathText text={postText} />
          </Paragraph>
          <PostFormula formula={formula} />
          <Box className={threadStyles.actions()}>
            <LikeButton isLiked={isLiked} likes={likes} onToggle={onToggleLike} />
            <PostCount Icon={PiArrowsLeftRightBold} count={reposts} />
            <PostCount Icon={PiChatCircleDuotone} count={replyCount} />
          </Box>
        </Box>
      </Box>

      <ThreadReplies replies={flatReplies} />
    </Box>
  );
}
