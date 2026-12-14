import React from "react";
import { fromPairs, partition } from "lodash-es";
import { OPENLOGIC_PARTS, getLiveSections, getSectionUrl, type ChapterNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { container } from "@/components/ui/recipes";
import navCopy from "@/data/copy/navigation.json";
import { footerTopicIndex as s } from "./FooterTopicIndex.styles";

const { footer } = navCopy;

/** Every open topic in the footer, grouped by part, then chapter; numbered as on the home page. */
export function FooterTopicIndex() {
  const numbers: Record<string, number> = fromPairs(getLiveSections().map((sec, i) => [sec.id, i + 1]));
  const liveParts = OPENLOGIC_PARTS.filter((part) => part.status === "live");

  return (
    <nav aria-label={footer.topicIndexHeading}>
      <div className={s.parts()}>
        {liveParts.map((part, i) => {
          const numbered = part.chapters.map((chapter, i) => ({ chapter, no: i + 1 }));
          const [open, soon] = partition(numbered, ({ chapter }) => chapter.status === "live");
          return (
            <section key={part.id} className={s.part()}>
              {part.heroImage && (
                <img src={part.heroImage} alt="" aria-hidden="true" loading="lazy" decoding="async" className={s.backdrop()} />
              )}
              <div className={container()}>
                {/* The heading opens the first band, so the footer begins on the band, not a plain strip above it. */}
                {i === 0 && <div className={s.heading()}>{footer.topicIndexHeading}</div>}
                <AppLink href={`/${part.slug}/`} className={s.partTitle()}>
                  {part.title}
                </AppLink>
                <div className={s.grid()}>
                  {open.map(({ chapter, no }) => (
                    <ChapterColumn key={chapter.id} chapter={chapter} no={no} numbers={numbers} />
                  ))}
                  {soon.length > 0 && (
                    <div>
                      <div className={s.chapterNo()}>
                        {soon.length} {footer.soonCountSuffix}
                      </div>
                      <h3 className={s.chapterTitle()}>{footer.soonHeading}</h3>
                      <ul className={s.list()}>
                        {soon.map(({ chapter, no }) => (
                          <li key={chapter.id} className={s.soonItem()}>
                            {footer.chapterPrefix} {no} · {chapter.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </nav>
  );
}

function ChapterColumn({ chapter, no, numbers }: { chapter: ChapterNode; no: number; numbers: Record<string, number> }) {
  const sections = chapter.sections.filter((sec) => sec.status === "live");

  return (
    <div>
      <div className={s.chapterNo()}>
        {footer.chapterPrefix} {no} · {sections.length} {footer.sectionCountSuffix}
      </div>
      <h3 className={s.chapterTitle()}>{chapter.title}</h3>
      <ol className={s.list()}>
        {sections.map((sec) => (
          <li key={sec.id} className={s.item()}>
            <span className={s.num()}>{numbers[sec.id]}</span>
            <AppLink href={getSectionUrl(sec)} className={s.link()}>
              {sec.title}
            </AppLink>
          </li>
        ))}
      </ol>
    </div>
  );
}
