"use client";

import { motion } from "framer-motion";

/* ============================================================================
 * PHASE 7 — THE CLOSING STATEMENT
 * The emotional conclusion of the site: a documentary-style final word
 * immediately before the footer. Deep navy wash over obsidian, an
 * architectural drafting-compass ornament, thin gold hairlines, generous
 * spacing, and a soft fade-in as guests scroll into the section.
 * ==========================================================================*/

export default function ClosingStatement() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative z-10 overflow-hidden px-5 py-28 sm:px-8 sm:py-36"
    >
      {/* deep navy wash — a quieter room at the end of the journey */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(110% 80% at 50% 0%, rgba(23,32,58,0.5), rgba(7,7,9,0) 62%), linear-gradient(180deg, rgba(12,16,28,0.55), rgba(7,7,9,0) 85%)",
        }}
      />

      {/* thin gold hairlines framing the statement */}
      <div aria-hidden="true" className="absolute inset-x-6 top-12 sm:inset-x-10">
        <div className="gold-hairline-x opacity-50" />
      </div>
      <div aria-hidden="true" className="absolute inset-x-6 bottom-12 sm:inset-x-10">
        <div className="gold-hairline-x opacity-50" />
      </div>

      <div className="relative mx-auto max-w-2xl text-center">
        {/* architectural ornament — the drafting compass, his lifelong tool */}
        <motion.svg
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9 }}
          viewBox="0 0 64 64"
          className="mx-auto h-14 w-14 text-champagne/60"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          <path d="M32 14 L38 42 L32 36 L26 42 Z" fill="currentColor" opacity="0.85" />
          <circle cx="32" cy="14" r="1.6" fill="currentColor" />
        </motion.svg>

        <motion.h2
          id="closing-title"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="mt-8 font-display text-2xl uppercase leading-snug tracking-wide2 gold-gradient-text sm:text-4xl"
        >
          A Life. A Legacy.
          <br />
          A Lasting Masterpiece.
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="gold-hairline-x mx-auto mt-6 max-w-[260px]"
        />

        <motion.blockquote
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mx-auto mt-9 max-w-xl font-serifAlt text-lg italic leading-relaxed text-ivory/90 sm:text-[22px]"
        >
          &ldquo;A life is much like a great structure. It is built with strong foundations, shaped
          by challenges, strengthened through perseverance, and remembered by the legacy it leaves
          behind.&rdquo;
        </motion.blockquote>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="mt-8 font-mono text-[11px] tracking-lux2 text-champagne/80 sm:text-xs"
        >
          — Celebrating 60 Years of Engr. Librado Elnas
        </motion.p>
      </div>

      {/* ---------------------------------------------------------------------
       * CELEBRANT'S SIGNATURE PORTRAIT (LE6)
       * The final visual tribute of the site: the celebrant's own portrait
       * held inside the thin, gold-outlined rectangular frame that closes
       * the journey — between the section's gold hairlines, below the
       * quotation and attribution, above the footer. The photograph is
       * shown IN FULL — never cropped, never distorted — at its natural
       * 3:4 proportion, framed with blueprint corner ticks and a faint gold
       * pool. No caption — the photograph speaks for itself.              */}
      <motion.figure
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, delay: 0.55 }}
        className="relative mx-auto mt-14 max-w-md sm:mt-16"
      >
        {/* faint gold illumination pooling behind the frame */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-6 -inset-y-4 opacity-70 blur-2xl"
          style={{
            background:
              "radial-gradient(55% 60% at 50% 55%, rgba(212,175,55,0.13), transparent 72%)",
          }}
        />

        {/* thin metallic-gold frame — the rectangular holder, holding LE6 in full */}
        <div className="relative rounded-xl border border-champagne/35 bg-obsidian/60 p-2 shadow-[0_26px_70px_-24px_rgba(0,0,0,0.85)] sm:p-2.5">
          <span aria-hidden="true" className="absolute left-1.5 top-1.5 h-3 w-3 border-l border-t border-champagne/70" />
          <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-3 w-3 border-r border-t border-champagne/70" />
          <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 h-3 w-3 border-b border-l border-champagne/70" />
          <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 h-3 w-3 border-b border-r border-champagne/70" />

          <div className="relative overflow-hidden rounded-lg bg-obsidian">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/photos/closing-portrait.jpg"
              alt="Engr. Librado Elnas in formal black attire with a gold tie — the celebrant at sixty"
              width={975}
              height={1300}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full"
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-champagne/20" />
          </div>
        </div>
      </motion.figure>
    </section>
  );
}
