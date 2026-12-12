"use client";

import { motion } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { copyText } from "@/lib/rsvp";
import { toast } from "@/lib/toast";
import SectionHeading from "./SectionHeading";
import { CalIcon } from "./Hero";

/* ============================================================================
 * PHASE 5 — VENUE CONCIERGE
 * Hidden Cove Resort showcase with deep-link navigation (Google Maps / Waze),
 * one-tap address copy with a gold toast, and the At-A-Glance pillar grid.
 * ==========================================================================*/

const wazeUrl = () =>
  `https://waze.com/ul?q=${encodeURIComponent(EVENT_CONFIG.venue.mapsQuery)}&navigate=yes`;

export default function VenueSection() {
  const copyAddress = async () => {
    const ok = await copyText(EVENT_CONFIG.venue.fullAddress);
    toast(ok ? "Address copied to clipboard" : "Copy failed — long-press the address instead", ok ? "gold" : "error");
  };

  return (
    <section id="venue" className="relative z-10 scroll-mt-16 px-5 py-24 sm:px-8">
      <SectionHeading
        eyebrow="Venue Concierge"
        title={EVENT_CONFIG.venue.name}
        sub={EVENT_CONFIG.venue.address}
      />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8 }}
        className="glass-card mx-auto mt-14 grid w-full max-w-5xl gap-10 p-7 sm:p-10 md:grid-cols-[1.15fr_1fr]"
      >
        {/* ---------------- resort showcase ---------------- */}
        <div>
          <div className="relative overflow-hidden rounded-xl border border-champagne/25 bg-obsidian/70 p-6 sm:p-8">
            {/* the real resort — LE7, an aerial photograph of Hidden Cove itself */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/photos/venue-hidden-cove.jpg"
              alt="Aerial view of Hidden Cove Resort, Manoboc, Baleno, Masbate — the celebration venue"
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full rounded-lg"
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-champagne/15" />
          </div>

          <h3 className="mt-8 font-display text-2xl uppercase tracking-wide2 text-ivory">
            {EVENT_CONFIG.venue.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-pewter">{EVENT_CONFIG.venue.address}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href={EVENT_CONFIG.venue.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-gold text-xs uppercase sm:text-sm">
              <MapIcon /> Open in Google Maps
            </a>
            <a href={wazeUrl()} target="_blank" rel="noopener noreferrer" className="btn-ghost-gold text-xs uppercase sm:text-sm">
              <WazeIcon /> Open in Waze
            </a>
            <button type="button" onClick={copyAddress} className="btn-ghost-gold text-xs uppercase sm:text-sm">
              <CopyIcon /> Copy Venue Address
            </button>
          </div>
        </div>

        {/* ---------------- at-a-glance pillars ---------------- */}
        <div className="flex flex-col gap-4">
          <GlanceCard icon={<CalIcon />} label="Date" value={EVENT_CONFIG.schedule.dateDisplay} note={EVENT_CONFIG.schedule.timezoneLabel} />
          <GlanceCard
            icon={<ClockIcon />}
            label="Time"
            value={EVENT_CONFIG.schedule.timeDisplay}
            note="Luncheon reception follows the program"
          />
          <GlanceCard
            icon={<HangerIcon />}
            label="Attire"
            value={EVENT_CONFIG.attire.label}
            note={EVENT_CONFIG.attire.note}
            swatches={EVENT_CONFIG.attire.swatches.map((s) => s.hex)}
          />
        </div>
      </motion.div>
    </section>
  );
}

function GlanceCard({
  icon,
  label,
  value,
  note,
  swatches,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
  swatches?: string[];
}) {
  return (
    <div className="rounded-xl border border-champagne/25 bg-obsidian/60 p-5 transition-colors hover:border-champagne/45">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne/40 text-champagne">
          {icon}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-lux2 text-pewter">{label}</span>
      </div>
      <p className="mt-3 font-serifAlt text-lg leading-snug text-ivory">{value}</p>
      {swatches && (
        <div className="mt-3 flex items-center gap-2">
          {swatches.map((hex) => (
            <span
              key={hex}
              title={hex}
              className="h-5 w-5 rounded-full border border-champagne/50"
              style={{ background: hex }}
            />
          ))}
          <span className="ml-1 font-mono text-[9px] tracking-wide2 text-pewter">dress palette</span>
        </div>
      )}
      {note && !swatches && <p className="mt-2 text-xs leading-relaxed text-pewter/85">{note}</p>}
      {note && swatches && <p className="mt-2 text-xs leading-relaxed text-pewter/85">{note}</p>}
    </div>
  );
}

/* ---- inline stroke icons (no icon library, no external deps) ---- */
export function MapIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}
export function WazeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 13.5c0-4 5-6.5 7.5-4.5 1.8 1.4 1.4 4.5-1 5.5l-1 .4" strokeLinecap="round" />
      <circle cx="9" cy="16.2" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14" cy="16.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 3h9A1.5 1.5 0 0 1 14.5 4.5V5" strokeLinecap="round" />
    </svg>
  );
}
export function ClockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" strokeLinecap="round" />
    </svg>
  );
}
export function HangerIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <path d="M12 8.5a2 2 0 1 1 2-2M12 8.5v1.2c0 .7-.4 1.1-1 1.5L4.6 14.6A1.8 1.8 0 0 0 5.6 18h12.8a1.8 1.8 0 0 0 1-4.4L13 11.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
