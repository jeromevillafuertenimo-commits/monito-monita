/* ============================================================================
 * RSVP + TRIBUTE PERSISTENCE & BACKEND HOOKS
 * ----------------------------------------------------------------------------
 * Everything below works out of the box with localStorage. To connect a real
 * backend later, you only ever touch the four functions marked BACKEND HOOK.
 *
 *   Supabase example (tables: rsvps, toasts):
 *     const { createClient } = require('@supabase/supabase-js')
 *     const supabase = createClient(URL, ANON_KEY)
 *     await supabase.from('rsvps').insert(payload)
 *
 *   Firebase example (collections: rsvps, toasts):
 *     await addDoc(collection(db, 'rsvps'), payload)
 *
 * The UI contract stays identical — swap the body, keep the signature.
 * ==========================================================================*/

import { EVENT_CONFIG } from "./event-config";

export type AttendanceStatus = "accepts" | "declines";

export interface RsvpRecord {
  name: string;
  contact: string;
  status: AttendanceStatus;
  partySize: number;
  notes: string;
  wish: string;
  submittedAt: string;
}

export interface ToastRecord {
  name: string;
  message: string;
  curated?: boolean;
  createdAt?: string;
}

const RSVP_KEY = "le60_rsvps_v1";
const TOAST_KEY = "le60_toasts_v1";

/* ------------------------- safe localStorage ---------------------------- */

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback; // corrupted or blocked storage — degrade gracefully
  }
}

function writeStore(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage disabled (private mode) — app still works
  }
}

/* ------------------------------ RSVP ------------------------------------ */

/** BACKEND HOOK #1 — persist an RSVP submission. */
export async function saveRsvp(record: RsvpRecord): Promise<boolean> {
  const list = readStore<RsvpRecord[]>(RSVP_KEY, []);
  list.push(record);
  const ok = writeStore(RSVP_KEY, list);
  await postWebhook("rsvp", record); // fire-and-forget; never blocks UI
  return ok;
}

/** BACKEND HOOK #2 — read every RSVP collected on this device. */
export function readRsvps(): RsvpRecord[] {
  return readStore<RsvpRecord[]>(RSVP_KEY, []);
}

/* ------------------------------ TOASTS ---------------------------------- */

/** Curated seeds carry this epoch timestamp as a watermark, so a stored copy
 *  of the baseline can be told apart from ordinary guest submissions and be
 *  refreshed in place without ever touching a guest's own toast. */
const SEED_STAMP = new Date(0).toISOString();
const SEED_FLAG = "le60_seeded_v1";
/** Bump this key (v2, v3, …) whenever the curated baseline in event-config.ts
 *  changes and already-visited devices should receive the new set once. */
const SEED_REFRESH_FLAG = "le60_seeded_v2";

function currentSeeds(): ToastRecord[] {
  return EVENT_CONFIG.tribute.seedToasts.map((t) => ({
    ...t,
    createdAt: SEED_STAMP,
  }));
}

/** BACKEND HOOK #3 — persist a guestbook toast. */
export async function saveToast(toast: ToastRecord): Promise<boolean> {
  const list = readStore<ToastRecord[]>(TOAST_KEY, []);
  list.unshift({ ...toast, createdAt: new Date().toISOString() });
  const ok = writeStore(TOAST_KEY, list);
  await postWebhook("toast", toast);
  return ok;
}

/** BACKEND HOOK #4 — read guestbook, seeded with the curated baseline. */
export function readToasts(): ToastRecord[] {
  const list = readStore<ToastRecord[]>(TOAST_KEY, []);
  const seeded = readStore<ToastRecord[]>(SEED_FLAG, []);

  // First visit on this device — lay down the curated baseline as-is.
  if (seeded.length === 0 && list.length === 0) {
    const seeds = currentSeeds();
    writeStore(TOAST_KEY, seeds);
    writeStore(SEED_FLAG, [1]);
    writeStore(SEED_REFRESH_FLAG, [1]);
    return seeds;
  }

  // One-time curated refresh: replace only the previously seeded baseline
  // copies (curated + epoch watermark) with the current set from
  // event-config.ts. Ordinary guest-submitted toasts are preserved in their
  // original order and stay above the curated tributes.
  if (readStore<ToastRecord[]>(SEED_REFRESH_FLAG, []).length === 0) {
    const guestEntries = list.filter((t) => !(t.curated && t.createdAt === SEED_STAMP));
    const refreshed = [...guestEntries, ...currentSeeds()];
    writeStore(TOAST_KEY, refreshed);
    writeStore(SEED_REFRESH_FLAG, [1]);
    return refreshed;
  }

  return list;
}

/* ---------------------------- optional webhook --------------------------- */

async function postWebhook(kind: "rsvp" | "toast", payload: unknown): Promise<void> {
  const url = EVENT_CONFIG.rsvp.webhookUrl;
  if (!url) return; // local-only mode — the default demo behaviour
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, payload, at: new Date().toISOString() }),
    });
  } catch {
    /* network failures never break the guest experience */
  }
}

/* ------------------------------ clipboard -------------------------------- */

/** Synchronous legacy copy — must run inside the user-gesture task. */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    const selection = document.getSelection();
    const saved = selection ? selection.rangeCount : 0;
    const savedRange = saved ? selection!.getRangeAt(0) : null;
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (savedRange && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }
    return ok;
  } catch {
    return false;
  }
}

/** Copy with a legacy fallback so older in-app browsers never crash. */
export async function copyText(text: string): Promise<boolean> {
  const secure = typeof window !== "undefined" && window.isSecureContext;
  if (!secure) return legacyCopy(text); // keep the gesture chain synchronous
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* permission denied / unsupported — fall through */
  }
  return legacyCopy(text);
}

/* ---------------------------- reduced motion ----------------------------- */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
