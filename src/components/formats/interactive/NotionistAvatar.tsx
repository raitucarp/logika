"use client";

import React, { useMemo } from "react";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";
import { thread as threadStyles } from "./ThreadFormat.styles";

const AVATAR_BACKGROUNDS = ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"];
const AVATAR_PIXELS = 96;

interface NotionistAvatarProps {
  readonly seed: string;
  readonly alt: string;
  readonly size?: "md" | "lg";
}

/** A drawn portrait that is always the same for the same name. */
export function NotionistAvatar({ seed, alt, size = "md" }: NotionistAvatarProps) {
  const dataUri = useMemo(
    () => createAvatar(notionists, { seed, size: AVATAR_PIXELS, backgroundColor: AVATAR_BACKGROUNDS }).toDataUri(),
    [seed]
  );
  return <img src={dataUri} alt={alt} className={threadStyles.avatar({ size })} />;
}
