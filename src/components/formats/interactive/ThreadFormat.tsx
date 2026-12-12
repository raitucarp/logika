"use client";

import React, { useMemo, useState } from "react";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";
import { GiConversation } from "react-icons/gi";
import { PiHeartFill, PiHeartDuotone, PiArrowsLeftRightBold, PiChatCircleDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { thread as s } from "./ThreadFormat.styles";

function NotionistAvatar({ seed, alt, size = "md" }: { seed: string; alt: string; size?: "md" | "lg" }) {
  const dataUri = useMemo(
    () =>
      createAvatar(notionists, {
        seed,
        size: 96,
        backgroundColor: ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"],
      }).toDataUri(),
    [seed]
  );
  return <img src={dataUri} alt={alt} className={s.avatar({ size })} />;
}

export function ThreadFormat({ topic }: { topic: TopicContent }) {
  const { thread } = topic;
  const ui = formatsUi.thread;
  const [liked, setLiked] = useState<Record<number, boolean>>({});

  return (
    <article className={cn(container({ pad: "top" }), "max-w-2xl")}>
      <header className="mb-6 space-y-4">
        <div>
          <span className={eyebrow({ tone: "secondary" })}>
            <GiConversation className="h-4 w-4" /> {ui.eyebrow}
          </span>
          <h1 className={heading({ level: "section", spacing: "normal" })}>{topic.title}</h1>
        </div>
        <div className={surface({ padding: "frame", clip: true })}>
          <img src={ui.image} alt={ui.imageAlt} className={coverImage({ height: "bannerSm", rounded: "2xl" })} />
        </div>
      </header>

      <div className={surface({ padding: "md" })}>
        <div className={s.author()}>
          <NotionistAvatar seed={thread.authorHandle} alt={thread.authorName} size="lg" />
          <div>
            <div className="text-base font-bold">{thread.authorName}</div>
            <div className="text-xs text-ink-muted">{thread.authorHandle} · {thread.timestamp}</div>
            <p className="mt-1 text-xs text-ink-soft">{thread.authorBio}</p>
          </div>
        </div>

        <div>
          {thread.posts.map((post, pIdx) => {
            const flatReplies: { displayName: string; handle: string; time: string; text: string; replyingTo: string }[] = [];
            if (post.reply) {
              flatReplies.push({ ...post.reply, replyingTo: thread.authorHandle });
              if (post.reply.nestedReply) {
                flatReplies.push({ ...post.reply.nestedReply, replyingTo: post.reply.handle });
              }
            }
            const hasMore = pIdx < thread.posts.length - 1;

            return (
              <div key={post.index} className={s.post()}>
                <div className={s.row()}>
                  <div className="flex flex-col items-center">
                    <NotionistAvatar seed={thread.authorHandle} alt={thread.authorName} />
                    {(flatReplies.length > 0 || hasMore) && <span className={s.connector()} />}
                  </div>
                  <div className="min-w-0 flex-1 pb-3">
                    <div className="mb-1 flex items-center gap-2 text-xs">
                      <span className="font-bold">{thread.authorName}</span>
                      <span className="text-ink-muted">{thread.authorHandle} · {post.index}/{thread.posts.length}</span>
                    </div>
                    <p className="whitespace-pre-line text-[15px] leading-relaxed"><RichMathText text={post.text} /></p>
                    {post.formula && (
                      <div className={s.formula()}>
                        <MathTex tex={post.formula} display />
                      </div>
                    )}
                    <div className={s.actions()}>
                      <button
                        type="button"
                        onClick={() => setLiked((l) => ({ ...l, [post.index]: !l[post.index] }))}
                        className={s.like({ liked: Boolean(liked[post.index]) })}
                      >
                        {liked[post.index] ? <PiHeartFill className="h-3.5 w-3.5" /> : <PiHeartDuotone className="h-3.5 w-3.5" />} {post.likes}
                      </button>
                      <span className="inline-flex items-center gap-1.5"><PiArrowsLeftRightBold className="h-3.5 w-3.5" /> {post.reposts}</span>
                      <span className="inline-flex items-center gap-1.5"><PiChatCircleDuotone className="h-3.5 w-3.5" /> {flatReplies.length}</span>
                    </div>
                  </div>
                </div>

                {flatReplies.map((rep, rIdx) => (
                  <div key={rIdx} className={s.row({ reply: true })}>
                    <div className="flex flex-col items-center">
                      <NotionistAvatar seed={rep.handle} alt={rep.displayName} />
                      {rIdx < flatReplies.length - 1 && <span className={s.connector({ size: "reply" })} />}
                    </div>
                    <div className="min-w-0 flex-1 pb-2">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span className="font-bold">{rep.displayName}</span>
                        <span className="text-ink-muted">{rep.handle} · {rep.time}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">
                        {ui.replyingPrefix} <span className="text-secondary">{rep.replyingTo}</span>
                      </div>
                      <p className={text({ className: "mt-1" })}><RichMathText text={rep.text} /></p>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
