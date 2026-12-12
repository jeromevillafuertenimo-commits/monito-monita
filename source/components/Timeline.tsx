"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import SectionHeading from "./SectionHeading";

/* ============================================================================
 * PHASE 4A — MILESTONE BLUEPRINT TIMELINE
 * Six chapters of a 60-year journey, each with a photo slot that swaps in
 * seconds via EVENT_CONFIG.timeline[i].image (empty slot renders an elegant
 * blueprint placeholder frame).
 * ==========================================================================*/

/* Photo-led chapters: the photograph is the storyteller. `featured` renders
 * the grand culmination holder (Chapter 6) — larger and celebratory. */
function PhotoSlot({
  image,
  chapter,
  pos = "50% 50%",
  featured = false,
}: {
  image: string;
  chapter: string;
  pos?: string;
  featured?: boolean;
}) {
  const aspect = featured ? "aspect-[3/2]" : "aspect-[4/3]";
  if (image) {
    return (
      <div
        className={`relative mt-4 overflow-hidden rounded-xl border ${
          featured ? "border-champagne/45 shadow-[0_0_44px_rgba(212,175,55,0.14)]" : "border-champagne/25"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={`${chapter} — a milestone photo`}
          className={`${aspect} w-full object-cover`}
          style={{ objectPosition: pos }}
          loading="lazy"
          decoding="async"
        />
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-champagne/20" />
        {featured && <span className="gold-hairline-x absolute inset-x-0 bottom-0 opacity-80" />}
      </div>
    );
  }
  return (
    <div
      className={`relative mt-4 ${aspect} overflow-hidden rounded-xl bg-obsidian/50 ${
        featured
          ? "border border-champagne/45 shadow-[0_0_44px_rgba(212,175,55,0.14)]"
          : "border border-dashed border-champagne/30"
      }`}
    >
      {/* blueprint corner ticks */}
      <span className={`absolute left-2 top-2 h-3 w-3 border-l border-t ${featured ? "border-champagne/70" : "border-champagne/50"}`} />
      <span className={`absolute right-2 top-2 h-3 w-3 border-r border-t ${featured ? "border-champagne/70" : "border-champagne/50"}`} />
      <span className={`absolute bottom-2 left-2 h-3 w-3 border-b border-l ${featured ? "border-champagne/70" : "border-champagne/50"}`} />
      <span className={`absolute bottom-2 right-2 h-3 w-3 border-b border-r ${featured ? "border-champagne/70" : "border-champagne/50"}`} />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        {/* compass glyph */}
        <svg viewBox="0 0 40 40" className={`h-8 w-8 ${featured ? "text-champagne/70" : "text-champagne/50"}`} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M20 8 L24 26 L20 22 L16 26 Z" fill="currentColor" opacity="0.8" />
        </svg>
        <span className={`font-mono uppercase tracking-lux2 ${featured ? "text-[10px] text-champagne/75" : "text-[9px] text-champagne/60"}`}>
          A keepsake from this chapter
        </span>
        {/* Swap note for editors: replace EVENT_CONFIG.timeline[i].image */}
        <span className="font-mono text-[8px] tracking-wide2 text-pewter/60">
          portrait to be framed
        </span>
      </div>
      {featured && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/2 animate-shimmer opacity-[0.07]"
          style={{ background: "linear-gradient(100deg, transparent, rgba(245,224,163,0.9), transparent)" }}
        />
      )}
    </div>
  );
}

export default function Timeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section id="journey" className="relative z-10 scroll-mt-16 py-24">
      <SectionHeading
        eyebrow="Milestone Blueprint"
        title="60 Years of Excellence"
        sub="A life drafted with purpose — six chapters, one masterwork. Swipe through the blueprint."
      />

      <div className="relative mt-14">
        {/* blueprint progress rail */}
        <div className="mx-auto mb-8 h-px w-[min(88vw,980px)] bg-champagne/15">
          <motion.div
            className="h-px origin-left"
            style={{ scaleX: progress, background: "linear-gradient(90deg, #AA8220, #D4AF37, #F5E0A3)" }}
          />
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1.25rem,calc(50vw-490px))] pb-4 [scrollbar-width:thin] sm:gap-7"
        >
          {EVENT_CONFIG.timeline.map((chapter, i) => {
            const featured = i === EVENT_CONFIG.timeline.length - 1; // Chapter 6 — the culmination
            return (
              <motion.article
                key={`${chapter.year}-${i}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px -40px" }}
                transition={{ duration: 0.6, delay: 0.05 * i }}
                className={`glass-card relative shrink-0 snap-center p-6 ${
                  featured
                    ? "w-[320px] ring-1 ring-inset ring-champagne/25 sm:w-[440px] sm:p-7"
                    : "w-[280px] sm:w-[320px]"
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] tracking-lux2 text-pewter">
                    CH.{pad2(i + 1)} / {pad2(EVENT_CONFIG.timeline.length)}
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-lux text-champagne">
                    {chapter.year}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg uppercase tracking-wide2 text-ivory">
                  {chapter.title}
                </h3>
                <div className="gold-hairline-x mt-3 opacity-70" />
                <PhotoSlot image={chapter.image} pos={chapter.pos} chapter={chapter.title} featured={featured} />
                {/* node diamond on the rail */}
                <span className="absolute -top-[26px] left-1/2 -translate-x-1/2 rotate-45 text-[7px] text-champagne/80">
                  ◆
                </span>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");
