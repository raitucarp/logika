"use client";

import React, { useMemo } from "react";
import { compact } from "lodash-es";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";
import { PiHeartFill, PiHeartDuotone, PiArrowsLeftRightBold, PiChatCircleDuotone } from "react-icons/pi";
import type { ThreadPost, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { thread as s } from "./ThreadFormat.styles";

const ui = formatsUi.thread;
const AVATAR_BACKGROUNDS = ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"];

type Thread = TopicContent["thread"];

/** A reply as shown under a post: who wrote it, and whom it answers. */
interface FlatReply {
  handle: string;
  displayName: string;
  time: string;
  text: string;
  replyingTo: string;
}

export function NotionistAvatar({ seed, alt, size = "md" }: { readonly seed: string; readonly alt: string; readonly size?: "md" | "lg" }) {
  const dataUri = useMemo(
    () => createAvatar(notionists, { seed, size: 96, backgroundColor: AVATAR_BACKGROUNDS }).toDataUri(),
    [seed]
  );
  return <img src={dataUri} alt={alt} className={s.avatar({ size })} />;
}

/** The line down to the next post or reply, when there is one. */
function Connector({ isShown, size }: { readonly isShown: boolean; readonly size?: "reply" }) {
  if (!isShown) return null;
  return <span className={s.connector({ size })} />;
}

function PostFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} display />
    </div>
  );
}

function LikeButton({ isLiked, likes, onToggle }: { readonly isLiked: boolean; readonly likes: string; readonly onToggle: () => void }) {
  const heartIcon = isLiked ? <PiHeartFill className="h-3.5 w-3.5" /> : <PiHeartDuotone className="h-3.5 w-3.5" />;
  return (
    <button type="button" onClick={onToggle} className={s.like({ liked: isLiked })}>
      {heartIcon} {likes}
    </button>
  );
}

function ReplyRow({ reply: { handle, displayName, time, text: replyText, replyingTo }, hasNext }: { readonly reply: FlatReply; readonly hasNext: boolean }) {
  return (
    <div className={s.row({ reply: true })}>
      <div className="flex flex-col items-center">
        <NotionistAvatar seed={handle} alt={displayName} />
        <Connector isShown={hasNext} size="reply" />
      </div>
      <div className="min-w-0 flex-1 pb-2">
        <div className="flex flex-wrap items-center gap-x-2 text-xs">
          <span className="font-bold">{displayName}</span>
          <span className="text-ink-muted">
            {handle} · {time}
          </span>
        </div>
        <div className="mt-0.5 text-[11px] text-ink-muted">
          {ui.replyingPrefix} <span className="text-secondary">{replyingTo}</span>
        </div>
        <p className={text({ className: "mt-1" })}>
          <RichMathText text={replyText} />
        </p>
      </div>
    </div>
  );
}

interface ThreadPostItemProps {
  readonly thread: Thread;
  readonly post: ThreadPost;
  readonly hasMore: boolean;
  readonly isLiked: boolean;
  readonly onToggleLike: () => void;
}

/** One post of the thread, with the reply to it and the reply to that reply. */
export function ThreadPostItem({ thread: { authorHandle, authorName, posts }, post, hasMore, isLiked, onToggleLike }: ThreadPostItemProps) {
  const { index, text: postText, formula, likes, reposts, reply } = post;
  const flatReplies: FlatReply[] = compact([
    reply && { ...reply, replyingTo: authorHandle },
    reply?.nestedReply && { ...reply.nestedReply, replyingTo: reply.handle },
  ]);
  const replyRows = flatReplies.map((flatReply, rIdx) => (
    <ReplyRow key={rIdx} reply={flatReply} hasNext={rIdx < flatReplies.length - 1} />
  ));
  return (
    <div className={s.post()}>
      <div className={s.row()}>
        <div className="flex flex-col items-center">
          <NotionistAvatar seed={authorHandle} alt={authorName} />
          <Connector isShown={flatReplies.length > 0 || hasMore} />
        </div>
        <div className="min-w-0 flex-1 pb-3">
          <div className="mb-1 flex items-center gap-2 text-xs">
            <span className="font-bold">{authorName}</span>
            <span className="text-ink-muted">
              {authorHandle} · {index}/{posts.length}
            </span>
          </div>
          <p className="whitespace-pre-line text-[15px] leading-relaxed">
            <RichMathText text={postText} />
          </p>
          <PostFormula formula={formula} />
          <div className={s.actions()}>
            <LikeButton isLiked={isLiked} likes={likes} onToggle={onToggleLike} />
            <span className="inline-flex items-center gap-1.5">
              <PiArrowsLeftRightBold className="h-3.5 w-3.5" /> {reposts}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PiChatCircleDuotone className="h-3.5 w-3.5" /> {flatReplies.length}
            </span>
          </div>
        </div>
      </div>

      {replyRows}
    </div>
  );
}
