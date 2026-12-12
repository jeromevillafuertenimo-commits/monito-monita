"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { readToasts, saveToast, type ToastRecord } from "@/lib/rsvp";
import { toast } from "@/lib/toast";
import SectionHeading from "./SectionHeading";

/* ============================================================================
 * PHASE 4B — INTERACTIVE TRIBUTE WALL ("LEAVE A TOAST")
 * Guests' wishes render onto an obsidian-and-gold masonry wall. Persisted in
 * localStorage for instant gratification; the persistence layer in lib/rsvp.ts
 * has marked BACKEND HOOKs ready for Supabase / Firebase.
 * ==========================================================================*/

export default function TributeWall() {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setToasts(readToasts());
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Please sign your toast.";
    if (!message.trim()) nextErrors.message = "A toast needs a few kind words.";
    else if (message.trim().length > EVENT_CONFIG.tribute.maxMessageLength)
      nextErrors.message = "Keep it under the golden limit.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const record: ToastRecord = { name: name.trim(), message: message.trim() };
    await saveToast(record); // BACKEND HOOK inside — swap for Supabase/Firebase
    setToasts((prev) => [{ ...record, createdAt: new Date().toISOString() }, ...prev]);
    setMessage("");
    setSubmitting(false);
    toast("Your toast is on the wall — thank you!");
  };

  return (
    <section id="toasts" className="relative z-10 scroll-mt-16 px-5 py-24 sm:px-8">
      <SectionHeading
        eyebrow="The Tribute Wall"
        title="Leave a Toast"
        sub="Share a memory or a wish for Engr. Librado — it joins the golden wall below."
      />

      {/* composer */}
      <motion.form
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7 }}
        onSubmit={submit}
        className="glass-card mx-auto mt-12 w-full max-w-xl p-6 sm:p-7"
        noValidate
      >
        <label htmlFor="toast-name" className="mb-2 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
          Your name
        </label>
        <input
          id="toast-name"
          className="field-input"
          placeholder="e.g. Maria Santos"
          maxLength={EVENT_CONFIG.tribute.maxNameLength}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "toast-name-error" : undefined}
        />
        {errors.name && (
          <p id="toast-name-error" className="mt-2 text-xs text-red-300/90">
            {errors.name}
          </p>
        )}

        <label htmlFor="toast-message" className="mb-2 mt-5 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
          Your toast
        </label>
        <textarea
          id="toast-message"
          className="field-input min-h-[104px] resize-y"
          placeholder="A memory, a wish, a raised glass…"
          maxLength={EVENT_CONFIG.tribute.maxMessageLength}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "toast-message-error" : "toast-counter"}
        />
        <div className="mt-2 flex items-center justify-between">
          {errors.message ? (
            <p id="toast-message-error" className="text-xs text-red-300/90">
              {errors.message}
            </p>
          ) : (
            <span
              id="toast-counter"
              aria-live="polite"
              className="font-mono text-[10px] text-pewter"
            >
              {message.length} / {EVENT_CONFIG.tribute.maxMessageLength}
            </span>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button type="submit" className="btn-gold text-xs uppercase sm:text-sm" disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
            {submitting ? "Raising…" : "Raise a Toast"}
          </button>
        </div>
      </motion.form>

      {/* ---- A TOAST FROM CHAM — the family's personal dedication ---- */}
      <motion.figure
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8 }}
        className="relative mx-auto mt-10 w-full max-w-xl overflow-hidden p-7 text-center sm:p-10"
        style={{
          background:
            "linear-gradient(165deg, rgba(212,175,55,0.12) 0%, rgba(17,17,21,0.92) 34%, rgba(13,13,16,0.94) 100%)",
          border: "1px solid rgba(212,175,55,0.38)",
          boxShadow: "0 0 60px rgba(212,175,55,0.08), inset 0 0 44px rgba(212,175,55,0.05)",
        }}
      >
        {/* gold corner ticks */}
        <span aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 border-l border-t border-champagne/60" />
        <span aria-hidden="true" className="absolute right-3 top-3 h-4 w-4 border-r border-t border-champagne/60" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-champagne/60" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-champagne/60" />

        <h3 className="font-display text-xl uppercase tracking-wide2 gold-gradient-text sm:text-2xl">
          A Toast from Cham
        </h3>
        <div className="mx-auto mt-4 flex max-w-[220px] items-center gap-3" aria-hidden="true">
          <span className="gold-hairline-x flex-1" />
          <span className="text-[9px] text-champagne">◆</span>
          <span className="gold-hairline-x flex-1" />
        </div>

        <blockquote className="mx-auto mt-6 max-w-[52ch] text-left font-serifAlt text-[15px] italic leading-[1.9] text-ivory/95 sm:text-base">
          Happy Birthday, Ninong! Thank you for everything you&rsquo;ve done and for being someone I have
          always looked up to. You&rsquo;ve inspired me in more ways than you know, and you&rsquo;re one of the
          biggest reasons I chose to pursue engineering. I hope that one day, I can make you as proud as
          you&rsquo;ve made me. Wishing you many more years of happiness, good health, and blessings. I am
          truly grateful to have you as my uncle and inspiration.
        </blockquote>

        <div className="mx-auto mt-6 flex max-w-[220px] items-center gap-3" aria-hidden="true">
          <span className="gold-hairline-x flex-1" />
          <span className="text-[9px] text-champagne">◆</span>
          <span className="gold-hairline-x flex-1" />
        </div>
        <figcaption className="mt-5 font-display text-base tracking-lux text-champagne sm:text-lg">
          — Cham
        </figcaption>
      </motion.figure>

      {/* masonry wall */}
      <div className="masonry mx-auto mt-14 w-full max-w-5xl" aria-live="polite">
        {toasts.map((t, i) => (
          <motion.figure
            key={`${t.createdAt ?? "seed"}-${t.name}-${i}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: Math.min(0.3, i * 0.04) }}
            className="glass-card relative p-5"
          >
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-3 font-serifAlt text-5xl leading-none text-champagne/20">
              &rdquo;
            </span>
            <blockquote className="pr-6 text-[13.5px] leading-relaxed text-ivory/90 break-words">
              {t.message}
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne/40 bg-obsidian font-display text-[11px] text-champagne">
                {t.name.trim().charAt(0).toUpperCase() || "?"}
              </span>
              <span className="font-mono text-[11px] tracking-wide2 text-luminous/90">{t.name}</span>
              {t.curated && (
                <span className="rounded-full border border-champagne/30 px-2 py-0.5 font-mono text-[8px] tracking-lux2 text-champagne/80">
                  CURATED
                </span>
              )}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
