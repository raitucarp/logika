import React from "react";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { flexBox, text } from "@/components/ui/recipes";
import { NotionistAvatar } from "./NotionistAvatar";
import { thread as threadStyles } from "./ThreadFormat.styles";
import { map } from "lodash-es";
import { Span } from "@/components/ui/Blocks";

const { replyingPrefix } = formatsUi.thread;
const REPLY_CONNECTOR_SIZE = "reply";
const CLASS_NAMES = {
  row: threadStyles.row({ reply: true }),
  avatarColumn: flexBox({ direction: "column", gap: "none" }),
  body: "min-w-0 flex-1 pb-2",
  byline: "flex flex-wrap items-center gap-x-2 text-xs",
  name: "font-bold",
  meta: "text-ink-muted",
  replyingTo: "mt-0.5 text-[11px] text-ink-muted",
  replyingHandle: "text-secondary",
  words: text({ className: "mt-1" }),
} as const;

/** A reply as shown under a post: who wrote it, and whom it answers. */
export interface FlatReply {
  readonly handle: string;
  readonly displayName: string;
  readonly time: string;
  readonly text: string;
  readonly replyingTo: string;
}

interface ThreadConnectorProps {
  readonly isShown: boolean;
  readonly size?: typeof REPLY_CONNECTOR_SIZE;
}

/** The line down to the next post or reply, when there is one. */
export function ThreadConnector({ isShown, size }: ThreadConnectorProps) {
  if (!isShown) return null;
  return <Span className={threadStyles.connector({ size })} />;
}

interface ReplyBylineProps {
  readonly reply: FlatReply;
}

/** Who replied, when, and to whom. */
const ReplyByline = ({ reply: { handle, displayName, time, replyingTo } }: ReplyBylineProps) => (
  <>
    <div className={CLASS_NAMES.byline}>
      <span className={CLASS_NAMES.name}>{displayName}</span>
      <span className={CLASS_NAMES.meta}>
        {handle} · {time}
      </span>
    </div>
    <div className={CLASS_NAMES.replyingTo}>
      {replyingPrefix} <span className={CLASS_NAMES.replyingHandle}>{replyingTo}</span>
    </div>
  </>
);

interface ReplyRowProps {
  readonly reply: FlatReply;
  readonly hasNext: boolean;
}

function ReplyRow({ reply, hasNext }: ReplyRowProps) {
  const { handle, displayName, text: replyText } = reply;
  return (
    <div className={CLASS_NAMES.row}>
      <div className={CLASS_NAMES.avatarColumn}>
        <NotionistAvatar seed={handle} alt={displayName} />
        <ThreadConnector isShown={hasNext} size={REPLY_CONNECTOR_SIZE} />
      </div>
      <div className={CLASS_NAMES.body}>
        <ReplyByline reply={reply} />
        <p className={CLASS_NAMES.words}>
          <RichMathText text={replyText} />
        </p>
      </div>
    </div>
  );
}

interface ThreadRepliesProps {
  readonly replies: readonly FlatReply[];
}

/** The replies under one post, joined by a line. */
export function ThreadReplies({ replies }: ThreadRepliesProps) {
  const renderReplyRow = (reply: FlatReply, replyIndex: number) => {
    const hasNext = replyIndex < replies.length - 1;
    return <ReplyRow key={replyIndex} reply={reply} hasNext={hasNext} />;
  };
  const replyRows = map(replies, renderReplyRow);
  return <>{replyRows}</>;
}
