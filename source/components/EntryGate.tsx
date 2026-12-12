"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { prefersReducedMotion } from "@/lib/rsvp";
import { ambient } from "@/lib/ambient";
import { EVENT_CONFIG } from "@/lib/event-config";

/* ============================================================================
 * PHASE 1 — THE UNSEALING RITUAL
 * An obsidian & gold monogrammed vault seal (LE • 60) wrapped in a rotating
 * precision compass dial. Press & hold to unseal (mouse / touch / pen),
 * with a fully keyboard-accessible fallback (Enter or Space).
 * ==========================================================================*/

const HOLD_MS = 1100;
const R = 110;
const CIRC = 2 * Math.PI * R;

type Phase = "idle" | "unlocked" | "opening";

/** Innate ambience — begin the swell inside the same user-gesture task. */
function beginAmbience(): void {
  if (EVENT_CONFIG.music.enabled) void ambient.setPlaying(true);
}

/** 60 engraved ticks around the dial. */
function TickRing() {
  return (
    <g aria-hidden="true">
      {Array.from({ length: 60 }).map((_, i) => {
        const major = i % 5 === 0;
        return (
          <line
            key={i}
            x1="170"
            y1={major ? 36 : 40}
            x2="170"
            y2={major ? 50 : 46}
            stroke={major ? "rgba(245,224,163,0.85)" : "rgba(212,175,55,0.5)"}
            strokeWidth={major ? 1.6 : 1}
            strokeLinecap="round"
            transform={`rotate(${(360 / 60) * i} 170 170)`}
          />
        );
      })}
    </g>
  );
}

export default function EntryGate({ onUnsealed }: { onUnsealed: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const ringRef = useRef<SVGCircleElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const hadPointerRef = useRef(false);
  const doneRef = useRef(false);

  /* Lock page scroll while the vault is sealed. */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const apply = useCallback((p: number) => {
    if (ringRef.current) ringRef.current.style.strokeDashoffset = String(CIRC * (1 - p));
    if (glowRef.current) glowRef.current.style.opacity = String(0.22 + p * 0.78);
    if (sealRef.current) sealRef.current.style.transform = `scale(${1 + p * 0.05})`;
  }, []);

  const buzz = (ms: number | number[]) => {
    try {
      navigator.vibrate?.(ms);
    } catch {
      /* haptics unsupported — purely optional */
    }
  };

  const complete = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    progressRef.current = 1;
    apply(1);
    buzz([14, 60, 22]);
    beginAmbience(); // keyboard path: Enter/Space is a user gesture too
    if (prefersReducedMotion()) {
      onUnsealed();
      return;
    }
    setPhase("unlocked");
    window.setTimeout(() => setPhase("opening"), 560);
    window.setTimeout(onUnsealed, 1780); // reveal as the doors finish parting
  }, [apply, onUnsealed]);

  const frame = useCallback(
    (ts: number) => {
      if (holdingRef.current) {
        const dt = Math.min(64, ts - lastTsRef.current);
        lastTsRef.current = ts;
        const before = progressRef.current;
        progressRef.current = Math.min(1, progressRef.current + dt / HOLD_MS);
        const crossed = (v: number) => before < v && progressRef.current >= v;
        if (crossed(0.25) || crossed(0.5) || crossed(0.75)) buzz(8);
        apply(progressRef.current);
        if (progressRef.current >= 1) {
          complete();
          return;
        }
        rafRef.current = requestAnimationFrame(frame);
      } else {
        /* decay back down if released early */
        progressRef.current = Math.max(0, progressRef.current - 0.055);
        apply(progressRef.current);
        if (progressRef.current > 0) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          rafRef.current = 0;
        }
      }
    },
    [apply, complete],
  );

  const startHold = useCallback(
    (e: React.PointerEvent) => {
      if (doneRef.current) return;
      e.preventDefault();
      hadPointerRef.current = true;
      holdingRef.current = true;
      lastTsRef.current = performance.now();
      beginAmbience(); // the swell rises inside the very first touch
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* pointer capture optional */
      }
      if (!rafRef.current) rafRef.current = requestAnimationFrame(frame);
    },
    [frame],
  );

  const endHold = useCallback(() => {
    holdingRef.current = false; // frame() begins the decay
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    /* Space would scroll the page — cancel it; Enter keeps native activation
       (click fires and completes the unseal since no pointer was used). */
    if (e.key === " ") e.preventDefault();
  };

  const doorsOpen = phase === "opening";

  return (
    <motion.div
      aria-hidden={doorsOpen}
      className={`fixed inset-0 z-50 ${doorsOpen ? "pointer-events-none" : ""}`}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      {/* ---------------------------- THE DOORS ---------------------------- */}
      <motion.div
        className="absolute inset-y-0 left-0 w-[52%] will-change-transform"
        style={{
          background:
            "linear-gradient(100deg, #0b0b0e 0%, #0e0e12 55%, #131318 100%)",
          boxShadow: "inset -1px 0 0 rgba(212,175,55,0.25)",
        }}
        animate={doorsOpen ? { x: "-103%" } : { x: 0 }}
        transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
      >
        <DoorDetail side="left" />
      </motion.div>
      <motion.div
        className="absolute inset-y-0 right-0 w-[52%] will-change-transform"
        style={{
          background:
            "linear-gradient(260deg, #0b0b0e 0%, #0e0e12 55%, #131318 100%)",
          boxShadow: "inset 1px 0 0 rgba(212,175,55,0.25)",
        }}
        animate={doorsOpen ? { x: "103%" } : { x: 0 }}
        transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
      >
        <DoorDetail side="right" />
      </motion.div>

      {/* --------------------------- THE SEAL ------------------------------ */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-6"
        animate={doorsOpen ? { opacity: 0, scale: 0.92 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <p className="mb-8 text-center font-mono text-[10px] uppercase tracking-lux2 text-pewter">
          The 60th Milestone of {EVENT_CONFIG.honoree.name}
        </p>

        {/* expanding gold ring flash at unlock */}
        {phase !== "idle" && (
          <motion.div
            className="pointer-events-none absolute h-[62vmin] w-[62vmin] rounded-full border border-champagne/50"
            initial={{ scale: 0.5, opacity: 0.8 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        )}

        <div
          ref={sealRef}
          className="relative will-change-transform"
          style={{ transition: "transform 80ms linear" }}
        >
          {/* soft gold glow breathing behind the seal */}
          <div
            ref={glowRef}
            className="pointer-events-none absolute -inset-16 rounded-full"
            style={{
              opacity: 0.22,
              background:
                "radial-gradient(closest-side, rgba(212,175,55,0.4), rgba(212,175,55,0.12) 55%, transparent 75%)",
              transition: "opacity 120ms linear",
            }}
          />

          <button
            type="button"
            aria-label="Press and hold to unseal the invitation"
            aria-describedby="unseal-hint"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onPointerLeave={endHold}
            onKeyDown={onKeyDown}
            onClick={() => {
              /* keyboard path: Enter/Space fires click without pointer events */
              if (!hadPointerRef.current) complete();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className="relative block h-[74vmin] max-h-[340px] w-[74vmin] max-w-[340px] cursor-pointer select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-champagne/40"
            style={{ touchAction: "none", WebkitTouchCallout: "none" }}
          >
            <svg viewBox="0 0 340 340" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#AA8220" />
                  <stop offset="45%" stopColor="#D4AF37" />
                  <stop offset="60%" stopColor="#F5E0A3" />
                  <stop offset="100%" stopColor="#AA8220" />
                </linearGradient>
              </defs>

              {/* rotating outer engraved ring */}
              <g
                className="animate-dialSpinRev"
                style={{ transformOrigin: "170px 170px" }}
              >
                <circle
                  cx="170"
                  cy="170"
                  r="164"
                  fill="none"
                  stroke="rgba(212,175,55,0.30)"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                />
                <circle
                  cx="170"
                  cy="170"
                  r="156"
                  fill="none"
                  stroke="rgba(212,175,55,0.16)"
                  strokeWidth="1"
                />
              </g>

              {/* rotating tick ring */}
              <g className="animate-dialSpin" style={{ transformOrigin: "170px 170px" }}>
                <TickRing />
              </g>

              {/* engraved static rings */}
              <circle cx="170" cy="170" r="124" fill="none" stroke="url(#goldStroke)" strokeWidth="1.4" />
              <circle cx="170" cy="170" r="118" fill="rgba(13,13,16,0.88)" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />

              {/* progress ring */}
              <circle
                ref={ringRef}
                cx="170"
                cy="170"
                r={R}
                fill="none"
                stroke="url(#goldStroke)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC}
                transform="rotate(-90 170 170)"
              />
            </svg>

            {/* engraved monogram — one large metallic-gold 60 */}
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span
                className="font-display text-[96px] font-bold leading-none gold-gradient-text sm:text-[112px]"
                style={{
                  filter: "drop-shadow(0 8px 28px rgba(212,175,55,0.35))",
                  transform: "translateY(-2%)", // optical centering against the ring
                }}
              >
                60
              </span>
            </span>
          </button>
        </div>

        <div className="mt-10 text-center">
          <p className="font-mono text-xs uppercase tracking-lux text-ivory/90 sm:text-sm">
            {phase === "idle" ? "Press & hold to unseal" : "The vault is open"}
          </p>
          <p id="unseal-hint" className="mt-3 font-mono text-[10px] tracking-wide2 text-pewter">
            or press Enter · touch, mouse & keyboard supported
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Architectural door panels — hairline borders & corner rivets. */
function DoorDetail({ side }: { side: "left" | "right" }) {
  const align = side === "left" ? "right-6" : "left-6";
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div
        className={`absolute inset-y-8 ${align} w-px`}
        style={{
          background:
            "linear-gradient(180deg, transparent, rgba(212,175,55,0.35) 20%, rgba(212,175,55,0.35) 80%, transparent)",
        }}
      />
      <div className={`absolute top-1/2 ${align} -translate-y-1/2 pr-0 ${side === "left" ? "translate-x-0" : ""}`}>
        <div className="flex flex-col items-center gap-3">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block h-1.5 w-1.5 rounded-full"
              style={{ background: "rgba(212,175,55,0.4)", boxShadow: "0 0 8px rgba(212,175,55,0.5)" }}
            />
          ))}
        </div>
      </div>
      <span className="absolute bottom-10 left-0 right-0 text-center font-mono text-[9px] tracking-lux2 text-champagne/25">
        {side === "left" ? "VAULT 60 — OBSIDIAN" : "HIDDEN COVE — MASBATE"}
      </span>
    </div>
  );
}
