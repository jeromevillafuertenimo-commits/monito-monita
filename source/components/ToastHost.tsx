"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TOAST_EVENT, type ToastItem } from "@/lib/toast";

/* Gold confirmation toasts — bottom-center, thumb-friendly, auto-dismissing. */
export default function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastItem>).detail;
      setItems((prev) => [...prev.slice(-2), detail]); // max 3 stacked
      window.setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== detail.id));
      }, 2700);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[86px] z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.28 }}
            className="glass-card flex items-center gap-2.5 rounded-full px-5 py-3"
            style={{
              background: "linear-gradient(120deg, rgba(22,22,28,0.95), rgba(14,14,18,0.95))",
              borderColor: t.tone === "error" ? "rgba(220,120,120,0.5)" : "rgba(212,175,55,0.5)",
            }}
          >
            <span className="text-xs" aria-hidden="true">
              {t.tone === "error" ? "✕" : "✦"}
            </span>
            <span className="text-[13px] font-medium text-ivory">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
