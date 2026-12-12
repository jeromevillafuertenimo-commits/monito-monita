"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { EVENT_CONFIG } from "@/lib/event-config";
import { prefersReducedMotion, type RsvpRecord } from "@/lib/rsvp";
import { toast } from "@/lib/toast";

/* ============================================================================
 * VIP DIGITAL BOARDING PASS
 * A screenshottable pass rendered in DOM, plus a true PNG download drawn on
 * <canvas> (no external libraries). The barcode is deterministic — derived
 * from the guest's name hash.
 * ==========================================================================*/

function hashCode(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h;
}

/* deterministic pseudo-random stripe pattern */
function stripePattern(seed: string, count = 46): number[] {
  let h = hashCode(seed) || 1;
  const widths: number[] = [];
  for (let i = 0; i < count; i++) {
    h = (h * 1664525 + 1013904223) >>> 0;
    widths.push(1 + (h % 4));
    h = (h * 1664525 + 1013904223) >>> 0;
  }
  return widths;
}

function Barcode({ seed, className = "" }: { seed: string; className?: string }) {
  const widths = stripePattern(seed);
  return (
    <div aria-hidden="true" className={`flex items-stretch gap-[2px] ${className}`} style={{ height: 30 }}>
      {widths.map((w, i) => (
        <span
          key={i}
          className="block"
          style={{
            width: w,
            background: i % 3 === 0 ? "rgba(245,224,163,0.9)" : "rgba(212,175,55,0.75)",
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------ DOM pass ---------------------------------- */

export function BoardingPass({ record }: { record: RsvpRecord }) {
  const accepts = record.status === "accepts";
  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-champagne/40 bg-onyx shadow-card">
      <div className="flex">
        {/* main section */}
        <div className="flex-1 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold gold-gradient-text">LE·60</span>
            <span className="font-mono text-[9px] uppercase tracking-lux2 text-pewter">
              VIP Guest Entry Pass
            </span>
          </div>

          <p className="mt-6 font-mono text-[9px] uppercase tracking-lux2 text-pewter">Guest</p>
          <p className="mt-1 break-words font-serifAlt text-2xl leading-tight text-ivory">
            {record.name}
          </p>

          <span
            className={`mt-3 inline-block rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-lux2 ${
              accepts
                ? "border border-champagne/50 bg-champagne/10 text-luminous"
                : "border border-pewter/40 bg-transparent text-pewter"
            }`}
          >
            {accepts ? "Joyfully Accepts" : "With Regrets"}
          </span>

          <div className="gold-hairline-x my-5 opacity-60" />

          <div className="grid grid-cols-3 gap-2">
            <PassMeta label="Date" value="01 · 14 · 2027" />
            <PassMeta label="Time" value="12:00 PM" />
            <PassMeta label="Party" value={accepts ? `${record.partySize} ${record.partySize === 1 ? "Guest" : "Guests"}` : "—"} />
          </div>

          <p className="mt-4 font-mono text-[9px] leading-relaxed tracking-wide2 text-pewter">
            {EVENT_CONFIG.venue.name} · {EVENT_CONFIG.venue.address}
          </p>

          <div className="mt-5 flex items-end gap-3">
            <Barcode seed={record.name} className="flex-1" />
            <span className="font-mono text-[9px] tracking-lux2 text-champagne/80">
              {hashCode(record.name).toString(36).toUpperCase().slice(0, 6)}
            </span>
          </div>
        </div>

        {/* gold stub */}
        <div
          className="relative flex w-[84px] shrink-0 items-center justify-center border-l border-dashed border-obsidian/40"
          style={{
            background: "linear-gradient(160deg, #AA8220 0%, #D4AF37 42%, #F5E0A3 62%, #D4AF37 100%)",
          }}
        >
          <span
            className="font-display text-[13px] font-bold uppercase tracking-lux2 text-obsidian/85"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Diamond Jubilee · 01.14.27
          </span>
          <span className="absolute bottom-3 left-0 right-0 text-center font-mono text-[8px] font-bold text-obsidian/80" style={{ letterSpacing: "0.04em" }}>
            {accepts ? "ADMIT ONE" : "REGRETS"}
          </span>
        </div>
      </div>
    </div>
  );
}

function PassMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[8px] uppercase tracking-lux2 text-pewter">{label}</p>
      <p className="mt-1 font-mono text-[11px] font-semibold text-luminous">{value}</p>
    </div>
  );
}

/* --------------------------- PNG pass download ----------------------------- */

export async function downloadPassPng(record: RsvpRecord): Promise<void> {
  const W = 1040;
  const H = 460;
  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    toast("Could not generate the pass image — screenshot the pass instead", "error");
    return;
  }
  ctx.scale(dpr, dpr);

  /* make sure the luxury fonts are ready before drawing */
  try {
    await Promise.all([
      document.fonts.load('700 40px "Cormorant Garamond"'),
      document.fonts.load('700 30px "Cinzel Decorative"'),
      document.fonts.load('400 14px "JetBrains Mono"'),
      document.fonts.load('700 14px "JetBrains Mono"'),
    ]);
  } catch {
    /* draw with fallbacks */
  }

  const accepts = record.status === "accepts";
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  /* card */
  rr(6, 6, W - 12, H - 12, 22);
  ctx.fillStyle = "#0B0B0E";
  ctx.fill();
  ctx.strokeStyle = "rgba(212,175,55,0.65)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const stubX = 700;

  /* gold stub */
  ctx.save();
  rr(stubX, 6, W - 12 - stubX, H - 12, 22);
  ctx.clip();
  const grad = ctx.createLinearGradient(stubX, 0, W, H);
  grad.addColorStop(0, "#AA8220");
  grad.addColorStop(0.45, "#D4AF37");
  grad.addColorStop(0.65, "#F5E0A3");
  grad.addColorStop(1, "#AA8220");
  ctx.fillStyle = grad;
  ctx.fillRect(stubX, 0, W - stubX, H);
  ctx.restore();

  /* perforation */
  ctx.setLineDash([2, 7]);
  ctx.strokeStyle = "rgba(212,175,55,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(stubX, 22);
  ctx.lineTo(stubX, H - 22);
  ctx.stroke();
  ctx.setLineDash([]);

  const ls = (px: number) => {
    try {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
    } catch {
      /* older browsers draw unspaced */
    }
  };

  /* header */
  ls(2);
  ctx.fillStyle = "#D4AF37";
  ctx.font = '700 30px "Cinzel Decorative", serif';
  ctx.fillText("LE·60", 44, 62);
  ctx.fillStyle = "rgba(154,149,140,0.9)";
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ls(4);
  ctx.textAlign = "right";
  ctx.fillText("VIP GUEST ENTRY PASS", stubX - 28, 60);
  ctx.textAlign = "left";

  /* guest */
  ls(3);
  ctx.fillStyle = "rgba(154,149,140,0.9)";
  ctx.font = '400 12px "JetBrains Mono", monospace';
  ctx.fillText("GUEST", 44, 128);
  ctx.fillStyle = "#F4F1EA";
  let nameSize = 42;
  ctx.font = `700 ${nameSize}px "Cormorant Garamond", serif`;
  const maxNameW = stubX - 44 - 44;
  while (ctx.measureText(record.name).width > maxNameW && nameSize > 22) {
    nameSize -= 2;
    ctx.font = `700 ${nameSize}px "Cormorant Garamond", serif`;
  }
  ls(0);
  ctx.fillText(record.name, 44, 176);

  /* status chip */
  ls(3);
  ctx.font = '600 12px "JetBrains Mono", monospace';
  const chipText = accepts ? "JOYFULLY ACCEPTS" : "WITH REGRETS";
  const chipW = ctx.measureText(chipText).width + 32;
  ctx.strokeStyle = accepts ? "rgba(212,175,55,0.6)" : "rgba(154,149,140,0.5)";
  ctx.fillStyle = accepts ? "rgba(212,175,55,0.12)" : "rgba(154,149,140,0.08)";
  rr(44, 202, chipW, 34, 17);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accepts ? "#F5E0A3" : "rgba(154,149,140,0.95)";
  ctx.fillText(chipText, 60, 224);

  /* hairline */
  ctx.strokeStyle = "rgba(212,175,55,0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, 268);
  ctx.lineTo(stubX - 44, 268);
  ctx.stroke();

  /* meta row */
  ls(2);
  ctx.fillStyle = "rgba(154,149,140,0.9)";
  ctx.font = '400 11px "JetBrains Mono", monospace';
  ctx.fillText("DATE", 44, 298);
  ctx.fillText("TIME", 258, 298);
  ctx.fillText("PARTY SIZE", 452, 298);
  ctx.fillStyle = "#F5E0A3";
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText("01 · 14 · 2027", 44, 322);
  ctx.fillText("12:00 PM PHT", 258, 322);
  ctx.fillText(accepts ? `${record.partySize} GUEST${record.partySize === 1 ? "" : "S"}` : "—", 452, 322);

  ctx.fillStyle = "rgba(154,149,140,0.85)";
  ctx.font = '400 12px "JetBrains Mono", monospace';
  ls(1);
  ctx.fillText(`${EVENT_CONFIG.venue.name} — ${EVENT_CONFIG.venue.address}`.toUpperCase(), 44, 360);

  /* barcode */
  const widths = stripePattern(record.name);
  let bx = 44;
  ctx.fillStyle = "rgba(245,224,163,0.92)";
  for (let i = 0; i < widths.length; i++) {
    ctx.fillStyle = i % 3 === 0 ? "rgba(245,224,163,0.92)" : "rgba(212,175,55,0.75)";
    ctx.fillRect(bx, 396, widths[i], 36);
    bx += widths[i] + 2;
    if (bx > stubX - 60) break;
  }

  /* stub text */
  ctx.save();
  ctx.translate(stubX + 84, H / 2);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ls(6);
  ctx.fillStyle = "rgba(7,7,9,0.85)";
  ctx.font = '700 17px "Cinzel Decorative", serif';
  ctx.fillText("DIAMOND JUBILEE · 01.14.27", 0, 0);
  ctx.restore();
  ctx.textAlign = "left";

  /* download */
  try {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("blob failed");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LE60-Guest-Pass-${record.name.replace(/[^a-z0-9]+/gi, "-").slice(0, 28) || "guest"}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast("VIP pass saved to your downloads");
  } catch {
    toast("Download blocked — long-press the pass to save it", "error");
  }
}

/* ---------------------------- gold particle burst -------------------------- */

export function BurstOverlay({ trigger }: { trigger: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!trigger || prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || canvas.parentElement?.clientWidth || 400;
    const h = canvas.clientHeight || 400;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    interface P {
      x: number; y: number; vx: number; vy: number; life: number; maxLife: number; r: number; color: string;
    }
    const colors = ["#D4AF37", "#F5E0A3", "#F4F1EA", "#AA8220"];
    const cx = w / 2;
    const cy = h * 0.42;
    const parts: P[] = Array.from({ length: 120 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 7;
      const maxLife = 0.9 + Math.random() * 0.9;
      return {
        x: cx + (Math.random() - 0.5) * 30,
        y: cy + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        life: 0,
        maxLife,
        r: 1.4 + Math.random() * 2.8,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    });

    let raf = 0;
    let last = performance.now();
    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of parts) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // gentle gravity
        p.vx *= 0.99;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive > 0) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [trigger]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
