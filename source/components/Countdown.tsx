"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { downloadIcs, googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendar";
import { prefersReducedMotion } from "@/lib/rsvp";
import { toast } from "@/lib/toast";
import { CalIcon } from "./Hero";
import SectionHeading from "./SectionHeading";

/* ============================================================================
 * PHASE 3 — LIVE PRECISION CHRONOMETER
 * Ticks toward January 14, 2027 · 12:00 PM (UTC+8, Manila) inside chamfered
 * obsidian modules with smooth digit transitions and a one-tap calendar
 * dropdown: Apple (.ics) · Google · Outlook.
 * ==========================================================================*/

const TARGET = new Date(EVENT_CONFIG.schedule.startISO).getTime();

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeRemaining(): Remaining {
  const diff = Math.max(0, TARGET - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
  };
}

const pad2 = (n: number) => String(n).padStart(2, "0");

function Unit({ value, label, delayIndex }: { value: string | null; label: string; delayIndex: number }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="chamfer glass-card relative flex h-[86px] w-[72px] items-center justify-center sm:h-[132px] sm:w-[112px]">
        {/* watch-index tick strips */}
        <span
          aria-hidden="true"
          className="absolute left-2 right-2 top-[5px] h-[5px] opacity-60"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(212,175,55,0.55) 0 1px, transparent 1px 9px)",
          }}
        />
        <span
          aria-hidden="true"
          className="absolute bottom-[5px] left-2 right-2 h-[5px] opacity-60"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(212,175,55,0.55) 0 1px, transparent 1px 9px)",
          }}
        />
        <div className="relative overflow-hidden px-1">
          {value === null ? (
            <span className="font-mono text-3xl tabular-nums text-champagne/40 sm:text-5xl">––</span>
          ) : prefersReducedMotion() ? (
            <span className="font-mono text-3xl font-semibold tabular-nums text-ivory sm:text-5xl">
              {value}
            </span>
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={value}
                initial={{ y: -18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 18, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.3, 0.9, 0.4, 1], delay: delayIndex * 0.012 }}
                className="block font-mono text-3xl font-semibold tabular-nums text-ivory sm:text-5xl"
                style={{ textShadow: "0 0 22px rgba(212,175,55,0.35)" }}
              >
                {value}
              </motion.span>
            </AnimatePresence>
          )}
        </div>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-lux2 text-pewter sm:text-[11px]">
        {label}
      </span>
    </div>
  );
}

const Colon = () => (
  <span
    aria-hidden="true"
    className="mb-6 hidden font-mono text-2xl text-champagne/70 sm:block"
    style={{ animation: "cueDrop 1s steps(2) infinite" }}
  >
    :
  </span>
);

function CalendarMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (kind: "apple" | "google" | "outlook") => {
    try {
      if (kind === "apple") {
        downloadIcs();
        toast("Calendar file downloaded — open it to add the event");
      } else if (kind === "google") {
        window.open(googleCalendarUrl(), "_blank", "noopener,noreferrer");
      } else {
        window.open(outlookCalendarUrl(), "_blank", "noopener,noreferrer");
      }
    } catch {
      toast("Calendar could not be opened — please try again", "error");
    }
    setOpen(false);
  };

  const item =
    "flex min-h-[48px] w-full items-center gap-3 px-4 text-left text-[13px] text-ivory/90 hover:bg-champagne/10 hover:text-luminous transition-colors";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="btn-ghost-gold text-xs uppercase sm:text-sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <CalIcon /> Add to Calendar
        <svg viewBox="0 0 12 8" className={`h-2 w-3 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Choose a calendar"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="glass-card absolute bottom-full left-1/2 z-30 mb-3 w-64 -translate-x-1/2 overflow-hidden py-2"
          >
            <button role="menuitem" className={item} onClick={() => choose("apple")}>
              <span className="text-champagne">&#63743;</span> Apple Calendar (.ics)
            </button>
            <div className="mx-3 h-px bg-champagne/15" />
            <button role="menuitem" className={item} onClick={() => choose("google")}>
              <span className="font-mono text-champagne">G</span> Google Calendar
            </button>
            <div className="mx-3 h-px bg-champagne/15" />
            <button role="menuitem" className={item} onClick={() => choose("outlook")}>
              <span className="font-mono text-champagne">O</span> Outlook
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Countdown() {
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    const tick = () => {
      if (TARGET - Date.now() <= 0) {
        setElapsed(true);
        setRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setRemaining(computeRemaining());
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const d = remaining ? (remaining.days > 99 ? String(remaining.days) : pad2(remaining.days)) : null;
  const h = remaining ? pad2(remaining.hours) : null;
  const m = remaining ? pad2(remaining.minutes) : null;
  const s = remaining ? pad2(remaining.seconds) : null;

  return (
    <section id="countdown" className="relative z-10 scroll-mt-16 px-5 py-24 sm:px-8">
      <SectionHeading
        eyebrow="Live Precision Chronometer"
        title="Countdown to the Diamond Hour"
        sub={`${EVENT_CONFIG.schedule.dateDisplay} · ${EVENT_CONFIG.schedule.timeDisplay} · ${EVENT_CONFIG.schedule.timezoneLabel}`}
      />

      {elapsed ? (
        <p className="mx-auto mt-12 max-w-xl text-center font-serifAlt text-2xl italic text-luminous">
          The celebration has begun — welcome to the Diamond Hour.
        </p>
      ) : (
        <div className="mt-12 flex items-start justify-center gap-1 sm:gap-3">
          <Unit value={d} label="Days" delayIndex={0} />
          <Colon />
          <Unit value={h} label="Hours" delayIndex={1} />
          <Colon />
          <Unit value={m} label="Minutes" delayIndex={2} />
          <Colon />
          <Unit value={s} label="Seconds" delayIndex={3} />
        </div>
      )}

      <div className="mt-12 flex justify-center">
        <CalendarMenu />
      </div>
      <p className="mt-5 text-center font-mono text-[10px] tracking-wide2 text-pewter">
        All times Philippine Standard Time · Hidden Cove Resort, Manoboc, Baleno, Masbate
      </p>
    </section>
  );
}
