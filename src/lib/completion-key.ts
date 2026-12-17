/** A completed page is stored under `sectionId:formatSlug`; these helpers keep that shape in one place. */
const KEY_SEPARATOR = ":";

export interface CompletionKeyParts {
  readonly sectionId: string;
  readonly formatSlug: string;
}

export const toCompletionKey = ({ sectionId, formatSlug }: CompletionKeyParts): string =>
  `${sectionId}${KEY_SEPARATOR}${formatSlug}`;

export const parseCompletionKey = (completionKey: string): CompletionKeyParts => {
  const [sectionId = "", formatSlug = ""] = completionKey.split(KEY_SEPARATOR);
  return { sectionId, formatSlug };
};

export const isKeyOfSection = (completionKey: string, sectionId: string): boolean =>
  completionKey.startsWith(`${sectionId}${KEY_SEPARATOR}`);

export const isKeyOfFormat = (completionKey: string, formatSlug: string): boolean =>
  completionKey.endsWith(`${KEY_SEPARATOR}${formatSlug}`);
