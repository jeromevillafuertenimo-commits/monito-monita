"use client";

import { motion } from "framer-motion";

/* Shared luxury section heading — eyebrow, gold serif title, hairline, sub. */
export default function SectionHeading({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6 }}
        className="font-mono text-[10px] uppercase tracking-lux2 text-champagne/90 sm:text-xs"
      >
        ◆ {eyebrow} ◆
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, delay: 0.08 }}
        className="mt-4 font-display text-2xl uppercase leading-snug tracking-wide2 gold-gradient-text sm:text-4xl"
      >
        {title}
      </motion.h2>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, delay: 0.15 }}
        className="gold-hairline-x mx-auto mt-5 max-w-[280px]"
      />
      {sub && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-4 text-[13px] leading-relaxed text-pewter sm:text-sm"
        >
          {sub}
        </motion.p>
      )}
    </div>
  );
}
