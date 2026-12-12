"use client";

/* Elegant global error boundary — the invitation never shows a raw crash. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.25rem",
        background: "#070709",
        color: "#F4F1EA",
        padding: "1.5rem",
        textAlign: "center",
        fontFamily: "var(--font-body), sans-serif",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "1.6rem",
          letterSpacing: "0.18em",
          color: "#D4AF37",
          textTransform: "uppercase",
        }}
      >
        A Momentary Fault
      </div>
      <p style={{ color: "#9A958C", maxWidth: "26rem", lineHeight: 1.7 }}>
        The golden seal did not turn as expected. Please try again — your
        invitation awaits.
      </p>
      <button
        onClick={reset}
        style={{
          minHeight: "48px",
          padding: "0 1.6rem",
          borderRadius: "9999px",
          border: "1px solid rgba(212,175,55,0.55)",
          color: "#F5E0A3",
          background: "rgba(212,175,55,0.08)",
          letterSpacing: "0.14em",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Retry
      </button>
    </div>
  );
}
