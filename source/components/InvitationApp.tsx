"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, MotionConfig } from "framer-motion";
import { ambient } from "@/lib/ambient";
import EntryGate from "./EntryGate";
import GoldDust from "./GoldDust";
import BlueprintLayer from "./BlueprintLayer";
import Hero from "./Hero";
import Countdown from "./Countdown";
import Timeline from "./Timeline";
import TributeWall from "./TributeWall";
import VenueSection from "./VenueSection";
import RsvpDrawer from "./RsvpDrawer";
import ClosingStatement from "./ClosingStatement";
import ToastHost from "./ToastHost";
import { EVENT_CONFIG } from "@/lib/event-config";

/* ============================================================================
 * INVITATION APP — master composition.
 * Journey: Vault seal (Phase 1) → Hero foil crest (2) → Chronometer (3)
 *          → Blueprint timeline & tribute wall (4) → Venue concierge (5)
 *          → RSVP concierge + VIP pass (6). The gold "Confirm Your Presence"
 *          CTA floats above everything once the vault is opened.
 * ==========================================================================*/

export default function InvitationApp() {
  const [revealed, setRevealed] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);

  /* Innate ambience — the pad fades in on the guest's very first touch (the
     press-and-hold on the vault seal). No sound button anywhere. */
  useEffect(() => {
    if (EVENT_CONFIG.music.enabled) ambient.autoStart();
  }, []);

  const handleUnsealed = useCallback(() => {
    setRevealed(true);
  }, []);

  const openRsvp = useCallback(() => setRsvpOpen(true), []);
  const closeRsvp = useCallback(() => setRsvpOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <BlueprintLayer />
      <GoldDust />
      <div className="grain-overlay" aria-hidden="true" />

      <main className="relative">
        <Hero onRsvp={openRsvp} />
        <Countdown />
        <Timeline />
        <TributeWall />
        <VenueSection />
        <ClosingStatement />
        <Footer />
      </main>

      {/* persistent magnetic gold CTA */}
      <AnimatePresence>
        {revealed && !rsvpOpen && <MagneticCta onClick={openRsvp} />}
      </AnimatePresence>

      <RsvpDrawer open={rsvpOpen} onClose={closeRsvp} />
      <ToastHost />

      <AnimatePresence>
        {!revealed && <EntryGate key="gate" onUnsealed={handleUnsealed} />}
      </AnimatePresence>
    </MotionConfig>
  );
}

/* -------------------------- magnetic floating CTA -------------------------- */

function MagneticCta({ onClick }: { onClick: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 });
  const sy = useSpring(y, { stiffness: 180, damping: 14 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 sm:justify-end sm:px-7"
    >
      <motion.button
        type="button"
        onClick={onClick}
        style={{ x: sx, y: sy }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          x.set(((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10);
          y.set(((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 6);
        }}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="btn-gold group relative text-xs uppercase sm:text-sm"
        aria-haspopup="dialog"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/3 animate-shimmer"
          style={{ background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)" }}
        />
        <SparkGlyph /> Confirm Your Presence
      </motion.button>
    </motion.div>
  );
}

const SparkGlyph = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M12 2l2.2 7.3L22 12l-7.8 2.7L12 22l-2.2-7.3L2 12l7.8-2.7z" opacity="0.9" />
  </svg>
);

/* ---------------------------------- footer --------------------------------- */

function Footer() {
  return (
    <footer className="relative z-10 px-6 pb-28 pt-10 text-center sm:pb-24">
      <div className="gold-hairline-x mx-auto max-w-md opacity-60" />
      <div className="mt-8 font-display text-lg gold-gradient-text tracking-wide2">LIBRADO @ 60</div>
      <p className="mt-3 text-[13px] italic leading-relaxed text-pewter">A Digital Tribute by Jerome and Cham</p>
      <p className="mt-4 font-mono text-[9px] uppercase tracking-lux2 text-pewter/70">
        Est. 1967 · Hidden Cove Resort · Baleno, Masbate
      </p>
    </footer>
  );
}
