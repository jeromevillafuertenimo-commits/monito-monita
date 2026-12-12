"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { prefersReducedMotion } from "@/lib/rsvp";

/* ============================================================================
 * PHASE 2 — HERO STAGE: INTERACTIVE 3D METALLIC FOIL CARD
 * The crest tilts toward the cursor (desktop), the finger (touch) and the
 * gyroscope (mobile). A specular highlight tracks the light source exactly
 * like hot-stamped gold foil on matte black cardstock.
 * ==========================================================================*/

function CornerTicks() {
  const base = "absolute h-5 w-5 border-champagne/60";
  return (
    <div aria-hidden="true">
      <span className={`${base} left-3 top-3 border-l border-t`} />
      <span className={`${base} right-3 top-3 border-r border-t`} />
      <span className={`${base} bottom-3 left-3 border-b border-l`} />
      <span className={`${base} bottom-3 right-3 border-b border-r`} />
    </div>
  );
}

export default function Hero({ onRsvp }: { onRsvp: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [gyroAvailable, setGyroAvailable] = useState(false);

  /* target rotation values (degrees) — springs smooth them into foil physics */
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotX = useSpring(tiltX, { stiffness: 140, damping: 16, mass: 0.6 });
  const rotY = useSpring(tiltY, { stiffness: 140, damping: 16, mass: 0.6 });

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const setFromPointer = (clientX: number, clientY: number) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const nx = Math.min(1, Math.max(0, px)) * 2 - 1;
      const ny = Math.min(1, Math.max(0, py)) * 2 - 1;
      tiltY.set(nx * 11); // rotateY follows horizontal sweep
      tiltX.set(-(ny * 9)); // rotateX follows vertical sweep
      if (sheenRef.current) {
        sheenRef.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        sheenRef.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      /* react to pointers hovering near the hero card */
      if (e.clientX > rect.left - 80 && e.clientX < rect.right + 80 && e.clientY > rect.top - 80 && e.clientY < rect.bottom + 80) {
        setFromPointer(e.clientX, e.clientY);
      }
    };

    const onPointerOut = () => {
      tiltX.set(0);
      tiltY.set(0);
    };

    /* --- gyroscope tilt (mobile) — iOS needs a one-time permission ask --- */
    type DOE = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    const attachGyro = () => {
      window.addEventListener("deviceorientation", onGyro as EventListener);
      setGyroAvailable(true);
    };
    const onGyro = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const ry = Math.max(-12, Math.min(12, (e.gamma ?? 0) * 0.22));
      const rx = Math.max(-12, Math.min(12, ((e.beta ?? 58) - 58) * 0.16));
      tiltY.set(ry);
      tiltX.set(rx);
      if (sheenRef.current) {
        sheenRef.current.style.setProperty("--mx", `${(50 + (e.gamma ?? 0) * 0.9).toFixed(1)}%`);
        sheenRef.current.style.setProperty("--my", `${(50 - ((e.beta ?? 58) - 58) * 0.9).toFixed(1)}%`);
      }
    };
    const askPermission = () => {
      try {
        const DOEctor = DeviceOrientationEvent as unknown as DOE;
        if (typeof DOEctor?.requestPermission === "function") {
          DOEctor.requestPermission()
            .then((res) => {
              if (res === "granted") attachGyro();
            })
            .catch(() => undefined);
        } else if (typeof DeviceOrientationEvent !== "undefined") {
          attachGyro();
        }
      } catch {
        /* gyro unsupported — pointer tilt still works */
      }
    };
    window.addEventListener("pointerdown", askPermission, { once: true, capture: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    return () => {
      window.removeEventListener("deviceorientation", onGyro as EventListener);
      window.removeEventListener("pointerdown", askPermission, { capture: true } as EventListenerOptions);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
    };
  }, [tiltX, tiltY]);

  return (
    <section
      id="invitation"
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-5 pb-44 pt-28 text-center sm:px-8 sm:pb-32"
    >
      {/* eyebrow chip */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mb-8 font-mono text-[10px] uppercase tracking-lux2 text-champagne/90 sm:text-xs"
      >
        ◆ {EVENT_CONFIG.milestone.jubilee} · Hidden Cove Resort · Baleno, Masbate ◆
      </motion.p>

      {/* ------------------------- THE FOIL CREST CARD ---------------------- */}
      <div className="relative w-full max-w-[560px]" style={{ perspective: 1100 }}>
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            ref={cardRef}
            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1100, transformStyle: "preserve-3d" }}
            className="glass-card relative overflow-hidden px-6 py-10 sm:px-10 sm:py-12"
          >
            <CornerTicks />

            {/* specular gold-foil sheen tracking the light */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={
                {
                  "--mx": "50%",
                  "--my": "38%",
                  background:
                    "radial-gradient(560px circle at var(--mx) var(--my), rgba(245,224,163,0.20), rgba(212,175,55,0.07) 42%, transparent 66%)",
                  mixBlendMode: "screen",
                } as React.CSSProperties
              }
            />
            {/* slow ambient foil sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/2 animate-shimmer opacity-[0.05]"
              style={{
                background:
                  "linear-gradient(100deg, transparent, rgba(245,224,163,0.9), transparent)",
              }}
            />

            <p
              className="font-mono text-[9px] uppercase tracking-lux2 text-pewter sm:text-[11px]"
              style={{ transform: "translateZ(28px)" }}
            >
              {EVENT_CONFIG.milestone.jubilee}
            </p>

            {/* primary focal heading — "A Celebration of 60 Remarkable Years" */}
            <div className="mt-5" style={{ transform: "translateZ(46px)" }}>
              <p className="font-display text-lg uppercase leading-tight tracking-wide2 text-ivory sm:text-2xl">
                A Celebration of
              </p>
              <div
                className="my-1 font-display text-[84px] font-bold leading-[0.95] gold-gradient-text sm:text-[104px]"
                style={{ filter: "drop-shadow(0 10px 26px rgba(212,175,55,0.28))" }}
              >
                60
              </div>
              <p className="font-display text-lg uppercase leading-tight tracking-wide2 text-ivory sm:text-2xl">
                Remarkable Years
              </p>
            </div>

            <p
              className="mx-auto mt-4 max-w-[320px] font-serifAlt text-[13px] italic leading-relaxed text-ivory/80 sm:text-sm"
              style={{ transform: "translateZ(24px)" }}
            >
              Honoring the life, achievements, and enduring legacy of Engr.&nbsp;Librado&nbsp;Elnas.
            </p>

            <div className="mx-auto my-6 flex max-w-[240px] items-center gap-3" style={{ transform: "translateZ(24px)" }}>
              <span className="gold-hairline-x flex-1" />
              <span className="text-[9px] text-champagne">◆</span>
              <span className="gold-hairline-x flex-1" />
            </div>

            <p
              className="font-display text-xl uppercase tracking-wide2 text-ivory sm:text-2xl"
              style={{ transform: "translateZ(34px)" }}
            >
              {EVENT_CONFIG.honoree.nameUppercase}
            </p>

            <p
              className="mt-4 font-mono text-[10px] tracking-lux text-pewter sm:text-xs"
              style={{ transform: "translateZ(20px)" }}
            >
              01 · 14 · 2027 — 12:00 PM PHT
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* -------------------------- THE GREETING ---------------------------- */}
      <motion.blockquote
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.15 }}
        className="mt-12 max-w-2xl font-serifAlt text-[22px] italic leading-relaxed text-ivory/95 sm:text-[27px]"
      >
        &ldquo;{EVENT_CONFIG.greeting}.&rdquo;
      </motion.blockquote>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.28 }}
        className="mt-6 max-w-xl text-sm leading-relaxed text-pewter sm:text-[15px]"
      >
        {EVENT_CONFIG.message}
      </motion.p>

      {/* ------------------------------ CTA ROW ------------------------------ */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <a href="#countdown" className="btn-ghost-gold text-xs uppercase sm:text-sm">
          <CalIcon /> Add to Calendar
        </a>
        <button type="button" onClick={onRsvp} className="btn-gold text-xs uppercase sm:text-sm">
          Confirm Your Presence
        </button>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="mt-16 flex flex-col items-center gap-2"
        aria-hidden="true"
      >
        <span className="font-mono text-[9px] tracking-lux2 text-pewter">SCROLL TO EXPLORE</span>
        <svg width="18" height="26" viewBox="0 0 18 26" className="animate-cueDrop text-champagne">
          <path d="M9 1v18M3 13l6 7 6-7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </motion.div>

      {gyroAvailable && (
        <span className="sr-only">Gyroscope tilt enabled</span>
      )}
    </section>
  );
}

export function CalIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
    </svg>
  );
}
