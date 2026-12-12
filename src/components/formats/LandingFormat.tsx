"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiSparkles, GiLightBulb } from "react-icons/gi";
import { PiCheckBold, PiQuotesDuotone, PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, surface, text } from "@/components/ui/recipes";
import { LandingSectionCard } from "./landing/LandingSectionCard";
import { landing as s } from "./LandingFormat.styles";

export function LandingFormat({ topic }: { topic: TopicContent }) {
  const { landing } = topic;
  const [swapped, setSwapped] = useState(false);
  const quickDemo = landing.quickDemo;
  const demoTex = quickDemo ? (swapped ? quickDemo.swappedTex : quickDemo.initialTex) : "";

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
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38 }} className="lg:col-span-5">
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
        <ul className={s.takeaways()}>
          {landing.takeaways.map((item, idx) => (
            <li key={idx} className={s.takeaway()}>
              <span className={s.check()}>
                <PiCheckBold className="h-3 w-3" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-snug"><RichMathText text={item.title} /></div>
                <p className={text({ size: "sm", className: "mt-1" })}><RichMathText text={item.detail} /></p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={surface({ variant: "inset", padding: "compact", className: "space-y-4" })}>
        <div>
          <div className={s.storyKicker()}>
            <PiQuotesDuotone className="h-3.5 w-3.5" /> {formatsUi.landing.storyKicker}
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">{landing.openingAnecdote.title}</h3>
          <p className={text({ className: "mt-2 whitespace-pre-line" })}>
            <RichMathText text={landing.openingAnecdote.body} />
          </p>
        </div>
        {quickDemo && (
          <div className={s.demo()}>
            <div className="text-xs sm:text-sm"><MathTex tex={demoTex} /></div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setSwapped((v) => !v)}
              className={s.swap()}
            >
              <PiShuffleBold className="h-3.5 w-3.5" />
              {quickDemo.swapLabel}
            </motion.button>
          </div>
        )}
      </section>

      <div className="space-y-6">
        {landing.sections.map((sec, idx) => (
          <LandingSectionCard key={sec.id} sec={sec} idx={idx} />
        ))}
      </div>
    </article>
  );
}
