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

function NotionistAvatar({ seed, alt, sizeClass = "h-9 w-9" }: { seed: string; alt: string; sizeClass?: string }) {
  const dataUri = useMemo(
    () =>
      createAvatar(notionists, {
        seed,
        size: 96,
        backgroundColor: ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"],
      }).toDataUri(),
    [seed]
  );
  return <img src={dataUri} alt={alt} className={`${sizeClass} shrink-0 rounded-full object-cover`} style={{ border: "1.5px solid var(--border-strong)" }} />;
}

export function ThreadFormat({ topic }: { topic: TopicContent }) {
  const { thread } = topic;
  const ui = formatsUi.thread;
  const [liked, setLiked] = useState<Record<number, boolean>>({});

  return (
    <article className="mx-auto max-w-2xl px-4 sm:px-6 pt-10">
      <header className="mb-6 space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
            <GiConversation className="h-4 w-4" /> {ui.eyebrow}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">{topic.title}</h1>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img src={ui.image} alt={ui.imageAlt} className="w-full h-36 sm:h-44 object-cover rounded-2xl art-adaptive" />
        </div>
      </header>

      <div className="paper-card rounded-3xl p-5 sm:p-7">
        <div className="pb-5 border-b flex items-center gap-3.5" style={{ borderColor: "var(--border-hairline)" }}>
          <NotionistAvatar seed={thread.authorHandle} alt={thread.authorName} sizeClass="h-12 w-12" />
          <div>
            <div className="font-bold text-base">{thread.authorName}</div>
            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>{thread.authorHandle} · {thread.timestamp}</div>
            <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>{thread.authorBio}</p>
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
              <div key={post.index} className="border-b last:border-b-0 py-5" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="flex items-stretch gap-3.5">
                  <div className="flex flex-col items-center">
                    <NotionistAvatar seed={thread.authorHandle} alt={thread.authorName} sizeClass="h-9 w-9" />
                    {(flatReplies.length > 0 || hasMore) && <span className="w-0.5 flex-1 min-h-[20px] mt-1.5" style={{ backgroundColor: "var(--border-strong)" }} />}
                  </div>
                  <div className="flex-1 min-w-0 pb-3">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="font-bold">{thread.authorName}</span>
                      <span style={{ color: "var(--ink-muted)" }}>{thread.authorHandle} · {post.index}/{thread.posts.length}</span>
                    </div>
                    <p className="text-[15px] leading-relaxed whitespace-pre-line"><RichMathText text={post.text} /></p>
                    {post.formula && (
                      <div className="mt-2.5 rounded-xl px-4 py-1.5 text-sm" style={{ backgroundColor: "var(--bg-elevated)" }}>
                        <MathTex tex={post.formula} display />
                      </div>
                    )}
                    <div className="mt-2.5 flex items-center gap-6 text-xs" style={{ color: "var(--ink-muted)" }}>
                      <button
                        type="button"
                        onClick={() => setLiked((l) => ({ ...l, [post.index]: !l[post.index] }))}
                        className="inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80"
                        style={liked[post.index] ? { color: "var(--accent-primary)" } : undefined}
                      >
                        {liked[post.index] ? <PiHeartFill className="h-3.5 w-3.5" /> : <PiHeartDuotone className="h-3.5 w-3.5" />} {post.likes}
                      </button>
                      <span className="inline-flex items-center gap-1.5"><PiArrowsLeftRightBold className="h-3.5 w-3.5" /> {post.reposts}</span>
                      <span className="inline-flex items-center gap-1.5"><PiChatCircleDuotone className="h-3.5 w-3.5" /> {flatReplies.length}</span>
                    </div>
                  </div>
                </div>

                {flatReplies.map((rep, rIdx) => (
                  <div key={rIdx} className="flex items-stretch gap-3.5 pt-2">
                    <div className="flex flex-col items-center">
                      <NotionistAvatar seed={rep.handle} alt={rep.displayName} sizeClass="h-9 w-9" />
                      {rIdx < flatReplies.length - 1 && <span className="w-0.5 flex-1 min-h-[16px] mt-1.5" style={{ backgroundColor: "var(--border-strong)" }} />}
                    </div>
                    <div className="flex-1 min-w-0 pb-2">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span className="font-bold">{rep.displayName}</span>
                        <span style={{ color: "var(--ink-muted)" }}>{rep.handle} · {rep.time}</span>
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                        {ui.replyingPrefix} <span style={{ color: "var(--accent-secondary)" }}>{rep.replyingTo}</span>
                      </div>
                      <p className="text-sm mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}><RichMathText text={rep.text} /></p>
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
