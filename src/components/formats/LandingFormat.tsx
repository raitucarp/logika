"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiSparkles, GiLightBulb } from "react-icons/gi";
import { PiQuotesDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, surface, text } from "@/components/ui/recipes";
import { LandingSectionCard } from "./landing/LandingSectionCard";
import { QuickDemoSwap, TakeawayItem } from "./landing/LandingParts";
import { landing as s } from "./LandingFormat.styles";

const HERO_ENTER = { opacity: 0, y: 10 };
const HERO_SHOWN = { opacity: 1, y: 0 };
const HERO_TRANSITION = { duration: 0.38 };

export function LandingFormat({ topic }: { readonly topic: TopicContent }) {
  const { landing } = topic;
  const { quickDemo, takeaways, sections, openingAnecdote } = landing;
  const takeawayItems = takeaways.map((takeaway, idx) => <TakeawayItem key={idx} takeaway={takeaway} />);
  const sectionCards = sections.map((sec, idx) => <LandingSectionCard key={sec.id} sec={sec} idx={idx} />);

  return (
    <article className={container({ width: "5xl", className: "space-y-8 pt-6" })}>
      <header className={s.hero()}>
        <div className="space-y-3.5 lg:col-span-7">
          <span className={s.kicker()}>
            <GiSparkles className="h-3.5 w-3.5" /> {landing.eyebrow}
          </span>
          <h1 className={s.headline()}>{landing.headline}</h1>
          <p className={text({ className: "sm:text-base" })}>{landing.subheadline}</p>
        </div>
        <motion.div initial={HERO_ENTER} animate={HERO_SHOWN} transition={HERO_TRANSITION} className="lg:col-span-5">
          <div className={surface({ radius: "2xl", padding: "frame", clip: true })}>
            <img src={landing.heroImage} alt={landing.headline} className={coverImage({ height: "lg", rounded: "xl" })} />
          </div>
        </motion.div>
      </header>

      <section className={surface({ ambient: true, padding: "compact" })}>
        <div className="mb-4 flex items-center gap-2">
          <GiLightBulb className="h-4 w-4 text-gold" />
          <h2 className="font-display text-xl font-bold">{formatsUi.landing.summaryHeading}</h2>
        </div>
        <ul className={s.takeaways()}>{takeawayItems}</ul>
      </section>

      <section className={surface({ variant: "inset", padding: "compact", className: "space-y-4" })}>
        <div>
          <div className={s.storyKicker()}>
            <PiQuotesDuotone className="h-3.5 w-3.5" /> {formatsUi.landing.storyKicker}
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">{openingAnecdote.title}</h3>
          <p className={text({ className: "mt-2 whitespace-pre-line" })}>
            <RichMathText text={openingAnecdote.body} />
          </p>
        </div>
        <QuickDemoSwap quickDemo={quickDemo} />
      </section>

      <div className="space-y-6">{sectionCards}</div>
    </article>
  );
}
