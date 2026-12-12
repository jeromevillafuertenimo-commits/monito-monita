"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/rsvp";

/* ============================================================================
 * AMBIENT GOLD DUST — weightless micro-particles drifting upward.
 * Canvas-based, DPR-aware, pauses when the tab is hidden, fully disabled
 * under prefers-reduced-motion. Zero re-renders, 60fps.
 * ==========================================================================*/

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  baseAlpha: number;
  twinkle: number;
  hue: 0 | 1; // 0 = champagne, 1 = luminous highlight
}

export default function GoldDust() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;
    let particles: Particle[] = [];
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const spawn = (fromBottom: boolean): Particle => ({
      x: Math.random() * w,
      y: fromBottom ? h + 10 : Math.random() * h,
      r: 0.6 + Math.random() * 1.7,
      vy: 0.14 + Math.random() * 0.4,
      swayAmp: 8 + Math.random() * 22,
      swayFreq: 0.15 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      baseAlpha: 0.16 + Math.random() * 0.4,
      twinkle: 0.4 + Math.random() * 1.6,
      hue: Math.random() < 0.18 ? 1 : 0,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.max(42, Math.floor((w * h) / 26000)));
      particles = Array.from({ length: count }, () => spawn(false));
    };

    let t = 0;
    const frame = () => {
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.vy;
        if (p.y < -12) particles[i] = spawn(true);
        const x = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
        const alpha = p.baseAlpha * (0.55 + 0.45 * Math.sin(t * p.twinkle + p.phase));
        ctx.beginPath();
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle =
          p.hue === 1
            ? `rgba(245, 224, 163, ${alpha.toFixed(3)})`
            : `rgba(212, 175, 55, ${alpha.toFixed(3)})`;
        ctx.fill();
        // faint halo for the larger motes
        if (p.r > 1.8) {
          ctx.beginPath();
          ctx.arc(x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(212, 175, 55, ${(alpha * 0.08).toFixed(3)})`;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2]"
    />
  );
}
