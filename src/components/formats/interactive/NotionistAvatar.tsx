"use client";

import React, { useMemo } from "react";
import { Avatar, Style } from "@dicebear/core/lite";
import notionistsDefinition from "@dicebear/styles/notionists.json";
import { thread as threadStyles } from "./ThreadFormat.styles";
import { Picture } from "@/components/ui/Blocks";

const AVATAR_BACKGROUNDS = ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"];
const AVATAR_PIXELS = 96;
/** The lite core skips validation: the definition is DiceBear's own, read once and shared by every portrait. */
const NOTIONISTS = new Style(notionistsDefinition);

interface NotionistAvatarProps {
  readonly seed: string;
  readonly alt: string;
  readonly size?: "md" | "lg";
}

/** A drawn portrait that is always the same for the same name. */
export function NotionistAvatar({ seed, alt, size = "md" }: NotionistAvatarProps) {
  const dataUri = useMemo(
    () => new Avatar(NOTIONISTS, { seed, size: AVATAR_PIXELS, backgroundColor: AVATAR_BACKGROUNDS }).toDataUri(),
    [seed]
  );
  return <Picture source={dataUri} description={alt} className={threadStyles.avatar({ size })} />;
}
