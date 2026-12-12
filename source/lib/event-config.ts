/* ============================================================================
 * EVENT_CONFIG — THE SINGLE SOURCE OF TRUTH FOR THE ENTIRE INVITATION
 * ----------------------------------------------------------------------------
 * Customize this object in seconds to update every screen of the app:
 * names, dates, venue, dress code, timeline chapters, photo slots, seeds.
 * Nothing else needs to be touched for a content-only update.
 * ==========================================================================*/

export const EVENT_CONFIG = {
  /* ---- HONOREE ----------------------------------------------------------*/
  honoree: {
    name: "Engr. Librado Elnas", // Full display name
    nameUppercase: "ENGR. LIBRADO ELNAS",
    givenName: "Librado",
    initials: "LE", // Engraved on the vault seal
    age: 60,
  },

  /* ---- MILESTONE / THEME ------------------------------------------------*/
  milestone: {
    label: "60th Birthday Celebration",
    jubilee: "The 60th Milestone", // replaces the former "Diamond Jubilee" label
    tagline: "Sixty Years of Excellence",
  },

  /* ---- HEADLINE GREETING (verbatim) -------------------------------------*/
  greeting:
    "You are cordially invited to join us in celebrating the 60th Birthday of Engr. Librado Elnas",

  /* ---- CORE INVITATION MESSAGE (verbatim) --------------------------------*/
  message:
    "Let\u2019s come together to honor and celebrate his life, achievements, and the wonderful journey of 60 years. Your presence will make this milestone truly special!",

  /* ---- SCHEDULE ----------------------------------------------------------
   * startISO drives the countdown, calendar links and .ics file.
   * endISO is the 4-hour reception hold used for calendar holds only.       */
  schedule: {
    startISO: "2027-01-14T12:00:00+08:00", // Thursday, January 14, 2027 · 12:00 PM PHT
    endISO: "2027-01-14T16:00:00+08:00",
    dateDisplay: "Thursday, January 14, 2027",
    timeDisplay: "12:00 PM",
    timezoneLabel: "Philippine Standard Time (UTC+8)",
  },

  /* ---- VENUE -------------------------------------------------------------*/
  venue: {
    name: "Hidden Cove Resort",
    address: "Manoboc, Baleno, Masbate, Philippines",
    fullAddress: "Hidden Cove Resort, Manoboc, Baleno, Masbate, Philippines",
    mapsQuery: "Hidden Cove Resort, Manoboc, Baleno, Masbate, Philippines",
    // Directed deep link opened when the "Open in Google Maps" button is pressed
    mapUrl: "https://maps.app.goo.gl/9pwMQoqbae7Kc2qi6",
  },

  /* ---- ATTIRE / DRESS CODE ------------------------------------------------
   * Swatches render as the palette preview in the At-a-Glance grid.         */
  attire: {
    label: "Smart Formal",
    note: "Garden-chic elegance for a tropical noon. A touch of gold is warmly encouraged.",
    swatches: [
      { hex: "#070709", name: "Obsidian" },
      { hex: "#D4AF37", name: "Champagne Gold" },
      { hex: "#F4F1EA", name: "Ivory" },
      { hex: "#41525B", name: "Deep Cove Teal" },
    ],
  },

  /* ---- MILESTONE BLUEPRINT TIMELINE ---------------------------------------
   * Six photo-led chapters — the photographs tell the story, so chapters
   * render number, year and title only (no descriptive paragraphs).
   * `image` holds the LE1–LE6 timeline photographs in chronological order.
   * `pos` is the CSS object-position that keeps each subject's face inside
   * the photo-frame crop. The final chapter renders as the grand culmination
   * with a larger, celebratory photo holder.                                */
  timeline: [
    {
      year: "1967",
      title: "The Foundation",
      image: "/photos/chapter-1-foundation.jpg",
      pos: "50% 30%",
    },
    {
      year: "1980s",
      title: "The Drafting Years",
      image: "/photos/chapter-2-drafting-years.jpg",
      pos: "50% 45%",
    },
    {
      year: "1990s",
      title: "Building the Future",
      image: "/photos/chapter-3-building-future.jpg",
      pos: "50% 20%",
    },
    {
      year: "2000s",
      title: "Family & Foundations",
      image: "/photos/chapter-4-family-foundations.jpg",
      pos: "50% 30%",
    },
    {
      year: "2010s",
      title: "A Legacy in Progress",
      image: "/photos/chapter-5-legacy-progress.jpg",
      pos: "50% 45%",
    },
    {
      year: "2027",
      title: "The Diamond Chapter",
      image: "/photos/chapter-6-diamond.jpg",
      pos: "50% 8%",
    },
  ],

  /* ---- TRIBUTE WALL -------------------------------------------------------
   * `seedToasts` appear on the wall as a curated baseline (marked Curated).
   * Guest toasts persist in localStorage; see lib/rsvp.ts for backend hooks. */
  tribute: {
    maxMessageLength: 500,
    maxNameLength: 42,
    seedToasts: [
      {
        name: "The Elnas Family",
        message:
          "Beyond everything you\u2019ve accomplished, what means the most is the person you are to us. Through every season of life, you\u2019ve given us reasons to be proud, grateful, and inspired. Today, we celebrate not just your 60 years, but the privilege of calling you ours. We love you, Papa!",
        curated: true,
      },
      {
        name: "Your College Barkada",
        message:
          "We may have taken different paths since those college days, but the memories and friendships we\u2019ve built remain. It\u2019s wonderful to see how far life has taken you, and even better to know that the person we\u2019ve known through the years is still someone worth celebrating. Here\u2019s to 60 years and a friendship that time cannot measure!",
        curated: true,
      },
      {
        name: "The Baleno Community",
        message:
          "A person\u2019s legacy is not measured only by what they\u2019ve achieved, but also by the lives they\u2019ve touched along the way. As you celebrate this milestone, may you know how much your presence and contributions are valued. Wishing you more meaningful years, good health, and countless reasons to celebrate.",
        curated: true,
      },
    ],
  },

  /* ---- RSVP ---------------------------------------------------------------
   * webhookUrl: leave "" to keep RSVPs in localStorage only. When filled,
   * submissions POST JSON to that endpoint (Supabase / Firebase / Make).    */
  rsvp: {
    partySizeMax: 12,
    webhookUrl: "",
  },

  /* ---- MUSIC --------------------------------------------------------------
   * Self-contained WebAudio ambient pad (no external file, zero broken
   * dependencies). INNATE PLAYBACK: it fades in on the guest's very first
   * touch — the press-and-hold on the vault seal — with no sound button
   * anywhere. Set enabled: false for a fully silent experience.             */
  music: {
    enabled: true,
  },
} as const;

export type EventConfig = typeof EVENT_CONFIG;
