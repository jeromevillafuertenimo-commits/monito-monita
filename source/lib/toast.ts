/* Minimal global toast bus — gold confirmation chips, zero dependencies. */

export interface ToastItem {
  id: number;
  message: string;
  tone: "gold" | "error";
}

const EVENT_NAME = "le60:toast";
let counter = 0;

export function toast(message: string, tone: "gold" | "error" = "gold"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastItem>(EVENT_NAME, {
      detail: { id: ++counter, message, tone },
    }),
  );
}

export const TOAST_EVENT = EVENT_NAME;
