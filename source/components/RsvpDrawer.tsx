"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { saveRsvp, type AttendanceStatus, type RsvpRecord } from "@/lib/rsvp";
import { toast } from "@/lib/toast";
import { BoardingPass, BurstOverlay, downloadPassPng } from "./BoardingPass";

/* ============================================================================
 * PHASE 6 — SEAMLESS INTERACTIVE RSVP CONCIERGE
 * Bespoke bottom-sheet drawer (drag-to-dismiss on mobile, Escape/overlay on
 * desktop). A successful submission triggers a celebratory gold-particle
 * burst and reveals the personalized VIP Digital Boarding Pass.
 * ==========================================================================*/

interface FormState {
  name: string;
  contact: string;
  status: AttendanceStatus | null;
  partySize: number;
  notes: string;
  wish: string;
}

const EMPTY_FORM: FormState = { name: "", contact: "", status: null, partySize: 2, notes: "", wish: "" };

export default function RsvpDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<RsvpRecord | null>(null);
  const [burst, setBurst] = useState(0);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const dragControls = useDragControls();

  /* reset when the drawer closes; focus the first field when it opens */
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => nameInputRef.current?.focus(), 420);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => {
      setForm(EMPTY_FORM);
      setErrors({});
      setConfirmed(null);
      setSubmitting(false);
    }, 350);
    return () => window.clearTimeout(id);
  }, [open]);

  /* Escape closes; body scroll locked while open */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Please tell us your name.";
    if (!form.status) next.status = "Choose joy or regrets — both are welcome.";
    if (form.status === "accepts" && !form.contact.trim())
      next.contact = "A number or email helps us reach you about the event.";
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    const record: RsvpRecord = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      status: form.status as AttendanceStatus,
      partySize: form.status === "accepts" ? form.partySize : 0,
      notes: form.notes.trim(),
      wish: form.wish.trim(),
      submittedAt: new Date().toISOString(),
    };
    await saveRsvp(record); // BACKEND HOOK inside — Supabase/Firebase ready
    setSubmitting(false);
    setConfirmed(record);
    setBurst((b) => b + 1);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="RSVP — Confirm your presence">
          {/* overlay */}
          <motion.button
            type="button"
            aria-label="Close RSVP"
            className="absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* panel */}
          <div className="absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              drag="y"
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120 || info.velocity.y > 600) onClose();
              }}
              initial={{ y: "102%", opacity: 0.6 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "102%", opacity: 0.4 }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="glass-card relative max-h-[94dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl"
              style={{ background: "linear-gradient(165deg, rgba(20,20,25,0.97), rgba(10,10,13,0.98))" }}
            >
              <BurstOverlay trigger={burst} />

              {/* drag handle */}
              <div className="sticky top-0 z-10 flex justify-center pt-3" onPointerDown={(e) => dragControls.start(e)}>
                <span className="h-1.5 w-14 cursor-grab rounded-full bg-champagne/40" aria-hidden="true" />
              </div>

              <div className="p-6 pt-2 sm:p-8">
                <AnimatePresence mode="wait" initial={false}>
                  {!confirmed ? (
                    /* ------------------------------ FORM ------------------------------ */
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="font-mono text-[10px] uppercase tracking-lux2 text-champagne/90">◆ RSVP Concierge ◆</p>
                      <h3 className="mt-2 font-display text-xl uppercase tracking-wide2 text-ivory">
                        Confirm Your Presence
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-pewter">
                        A few golden details and your seat at Hidden Cove is sealed.
                      </p>

                      <form onSubmit={submit} className="mt-6" noValidate>
                        <label htmlFor="rsvp-name" className="mb-2 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
                          Full name *
                        </label>
                        <input
                          id="rsvp-name"
                          ref={nameInputRef}
                          className="field-input"
                          placeholder="e.g. Juan Dela Cruz"
                          value={form.name}
                          onChange={(e) => set("name", e.target.value)}
                          aria-invalid={!!errors.name}
                        />
                        {errors.name && <p className="mt-2 text-xs text-red-300/90">{errors.name}</p>}

                        <label htmlFor="rsvp-contact" className="mb-2 mt-5 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
                          Contact number or email {form.status === "accepts" ? "*" : "(optional)"}
                        </label>
                        <input
                          id="rsvp-contact"
                          className="field-input"
                          inputMode="email"
                          placeholder="+63 917 ··· ···· or you@mail.com"
                          value={form.contact}
                          onChange={(e) => set("contact", e.target.value)}
                          aria-invalid={!!errors.contact}
                        />
                        {errors.contact && <p className="mt-2 text-xs text-red-300/90">{errors.contact}</p>}

                        <p className="mb-2 mt-5 font-mono text-[10px] uppercase tracking-lux2 text-pewter">Attendance *</p>
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Attendance status">
                          <StatusCard
                            active={form.status === "accepts"}
                            onClick={() => set("status", "accepts")}
                            title="Joyfully Accepts"
                            glyph="✦"
                          />
                          <StatusCard
                            active={form.status === "declines"}
                            onClick={() => set("status", "declines")}
                            title="Regretfully Declines"
                            glyph="❖"
                          />
                        </div>
                        {errors.status && <p className="mt-2 text-xs text-red-300/90">{errors.status}</p>}

                        {form.status === "accepts" && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                            <p className="mb-2 mt-5 font-mono text-[10px] uppercase tracking-lux2 text-pewter">
                              Party size
                            </p>
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                aria-label="Fewer guests"
                                onClick={() => set("partySize", Math.max(1, form.partySize - 1))}
                                className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne/40 text-xl text-luminous hover:bg-champagne/10"
                              >
                                −
                              </button>
                              <span className="min-w-[92px] text-center font-mono text-lg text-ivory" aria-live="polite">
                                {form.partySize} {form.partySize === 1 ? "guest" : "guests"}
                              </span>
                              <button
                                type="button"
                                aria-label="More guests"
                                onClick={() => set("partySize", Math.min(EVENT_CONFIG.rsvp.partySizeMax, form.partySize + 1))}
                                className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne/40 text-xl text-luminous hover:bg-champagne/10"
                              >
                                +
                              </button>
                            </div>
                          </motion.div>
                        )}

                        <label htmlFor="rsvp-notes" className="mb-2 mt-5 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
                          Dietary preferences or travel notes
                        </label>
                        <textarea
                          id="rsvp-notes"
                          className="field-input min-h-[72px]"
                          placeholder="e.g. seafood allergy, arriving from Manila via MBT…"
                          value={form.notes}
                          onChange={(e) => set("notes", e.target.value)}
                        />

                        <label htmlFor="rsvp-wish" className="mb-2 mt-5 block font-mono text-[10px] uppercase tracking-lux2 text-pewter">
                          Personal birthday wish for Engr. Librado
                        </label>
                        <textarea
                          id="rsvp-wish"
                          className="field-input min-h-[72px]"
                          placeholder="A few words he will treasure…"
                          maxLength={EVENT_CONFIG.tribute.maxMessageLength}
                          value={form.wish}
                          onChange={(e) => set("wish", e.target.value)}
                        />

                        <button type="submit" disabled={submitting} className="btn-gold mt-7 w-full text-sm uppercase" style={{ opacity: submitting ? 0.7 : 1 }}>
                          {submitting ? "Sealing your RSVP…" : form.status === "declines" ? "Send Regrets" : "Seal My RSVP"}
                        </button>
                      </form>
                    </motion.div>
                  ) : (
                    /* --------------------------- CONFIRMATION --------------------------- */
                    <motion.div
                      key="pass"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="text-center"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-lux2 text-champagne/90">
                        {confirmed.status === "accepts" ? "◆ RSVP Sealed · See You There ◆" : "◆ Regrets Lovingly Recorded ◆"}
                      </p>
                      <h3 className="mt-2 font-serifAlt text-2xl italic text-ivory">
                        {confirmed.status === "accepts"
                          ? `Thank you, ${confirmed.name.split(" ")[0]} — your pass awaits.`
                          : "You will be dearly missed, and lovingly remembered."}
                      </h3>

                      <div className="mt-6">
                        <BoardingPass record={confirmed} />
                      </div>

                      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                        <button type="button" className="btn-gold text-xs uppercase sm:text-sm" onClick={() => downloadPassPng(confirmed)}>
                          Download Pass (PNG)
                        </button>
                        <button type="button" className="btn-ghost-gold text-xs uppercase sm:text-sm" onClick={onClose}>
                          Done
                        </button>
                      </div>
                      <p className="mt-4 font-mono text-[9px] tracking-wide2 text-pewter">
                        Present this pass at the gate · Hidden Cove Resort · 01.14.2027
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

function StatusCard({
  active,
  onClick,
  title,
  glyph,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  glyph: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 text-left transition-all ${
        active
          ? "border-champagne bg-champagne/15 text-luminous shadow-halo"
          : "border-champagne/25 bg-obsidian/60 text-pewter hover:border-champagne/50"
      }`}
    >
      <span className={`text-lg ${active ? "text-champagne" : "text-pewter/70"}`} aria-hidden="true">
        {glyph}
      </span>
      <span className="text-[13px] font-semibold leading-tight">{title}</span>
    </button>
  );
}
