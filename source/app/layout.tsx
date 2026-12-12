import type { Metadata, Viewport } from "next";
import "./globals.css";

/* Self-hosted via @fontsource — zero external runtime dependencies. */
import "@fontsource/cinzel-decorative/400.css";
import "@fontsource/cinzel-decorative/700.css";
import "@fontsource/cinzel-decorative/900.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "You Are Invited · 60th Birthday of Engr. Librado Elnas",
  description:
    "You are cordially invited to join us in celebrating the 60th Birthday of Engr. Librado Elnas — Thursday, January 14, 2027 · 12:00 PM · Hidden Cove Resort, Manoboc, Baleno, Masbate.",
  openGraph: {
    title: "You Are Invited · 60th Birthday of Engr. Librado Elnas",
    description:
      "A Diamond Jubilee in Obsidian & Gold — Thursday, January 14, 2027 · 12:00 PM · Hidden Cove Resort, Baleno, Masbate. Press & hold to unseal your invitation.",
    url: "/",
    siteName: "LE·60 Diamond Jubilee",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "60th Birthday Invitation — Engr. Librado Elnas" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "You Are Invited · 60th Birthday of Engr. Librado Elnas",
    description:
      "A Diamond Jubilee in Obsidian & Gold — January 14, 2027 · Hidden Cove Resort, Baleno, Masbate.",
    images: ["/og.jpg"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
