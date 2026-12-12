"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/rsvp";

/* ============================================================================
 * BLUEPRINT LAYER — the Engineer's tribute.
 * Ultra-fine drafting grid, fibonacci arcs, compass ticks and micro
 * annotations at 5–8% opacity, gently responding to scroll and cursor.
 * Purely decorative (aria-hidden) and transform-driven (no re-renders).
 * ==========================================================================*/

const Ticks = () => {
  const ticks = Array.from({ length: 72 });
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      {ticks.map((_, i) => {
        const major = i % 6 === 0;
        return (
          <line
            key={i}
            x1="100"
            y1={major ? 4 : 7}
            x2="100"
            y2={major ? 16 : 12}
            stroke="rgba(212,175,55,0.5)"
            strokeWidth={major ? 1.4 : 0.8}
            transform={`rotate(${(360 / 72) * i} 100 100)`}
          />
        );
      })}
      <circle cx="100" cy="100" r="34" fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="0.8" />
      <circle cx="100" cy="100" r="2" fill="rgba(245,224,163,0.6)" />
    </svg>
  );
};

/** Golden-ratio spiral — five fibonacci quarter arcs. */
const Fibonacci = () => (
  <svg viewBox="0 0 380 235" className="h-full w-full" aria-hidden="true">
    <g fill="none" stroke="rgba(212,175,55,0.55)" strokeWidth="1">
      <path d="M 0 235 A 145 145 0 0 1 145 90" />
      <path d="M 145 90 A 89.7 89.7 0 0 1 234.7 179.7" />
      <path d="M 234.7 179.7 A 55.3 55.3 0 0 1 179.4 235" />
      <path d="M 179.4 235 A 34.4 34.4 0 0 1 145 200.6" transform="rotate(180 162.2 217.8)" />
      <path d="M 145 200.6 A 21.3 21.3 0 0 1 166.3 179.3" />
      <path d="M 0 235 H 145 V 90" strokeWidth="0.6" />
    </g>
    <text x="8" y="20" fill="rgba(212,175,55,0.4)" fontSize="9" fontFamily="var(--font-mono), monospace">
      PHI 1.618
    </text>
  </svg>
);

export default function BlueprintLayer() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    let raf = 0;
    let scrollY = 0;
    let cx = 0; // cursor offset -1..1
    let cy = 0;

    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onPointer = (e: PointerEvent) => {
      cx = (e.clientX / window.innerWidth) * 2 - 1;
      cy = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const frame = () => {
      const y = scrollY * -0.05;
      const x = cx * 8;
      const r = cx * 0.35;
      inner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div ref={innerRef} className="absolute inset-[-6%] will-change-transform">
        {/* Fine drafting grid, ~6% opacity */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(212,175,55,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.06) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        {/* Golden-ratio geometry, lower right */}
        <div className="absolute bottom-[6%] right-[-2%] h-[46vmin] w-[74vmin] opacity-[0.14]">
          <Fibonacci />
        </div>
        {/* Compass dial, upper left */}
        <div className="absolute -left-[9vmin] -top-[9vmin] h-[38vmin] w-[38vmin] opacity-[0.16] animate-dialSpinRev">
          <Ticks />
        </div>
        {/* Second compass dial, mid right */}
        <div className="absolute right-[4%] top-[38%] hidden h-[20vmin] w-[20vmin] opacity-[0.12] animate-dialSpin md:block">
          <Ticks />
        </div>
        {/* Micro blueprint annotations */}
        <span className="absolute left-[6%] top-[24%] font-mono text-[9px] tracking-lux2 text-champagne opacity-[0.10]">
          AXIS A-1 · ELEV +60.00
        </span>
        <span className="absolute bottom-[30%] left-[12%] hidden font-mono text-[9px] tracking-lux2 text-champagne opacity-[0.10] md:block">
          SCALE 1 : 60 · RIVET Ø12
        </span>
        <span className="absolute right-[8%] top-[14%] hidden font-mono text-[9px] tracking-lux2 text-champagne opacity-[0.10] md:block">
          GRID 14 · SECTION B-B
        </span>
        <span className="absolute bottom-[12%] right-[26%] font-mono text-[9px] tracking-lux2 text-champagne opacity-[0.10]">
          LOT 1967 — 2027 · AS BUILT
        </span>
      </div>
    </div>
  );
}
