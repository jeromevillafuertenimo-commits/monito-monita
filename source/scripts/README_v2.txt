============================================================================
 ENGR. LIBRADO ELNAS - 60TH BIRTHDAY E-INVITATION  (Photographs Edition)
 Packaged: December 12, 2026 - includes the real family photographs
============================================================================

Thank you! This archive contains the complete invitation site: the finished,
ready-to-run website (exactly what is live now) plus the full editable
source code.

WHAT IS NEW IN THIS EDITION
---------------------------
- The six life chapters now carry the six real timeline photographs
  (LE1 - LE6), placed in chronological order:
      CH.01  1967   The Foundation          LE1  (the vintage family photo)
      CH.02  1980s  The Drafting Years      LE2  (gathering under the hut)
      CH.03  1990s  Building the Future     LE3  (the studio portrait)
      CH.04  2000s  Family & Foundations    LE4  (the Christmas portrait)
      CH.05  2010s  A Legacy in Progress    LE5  (the forest adventure)
      CH.06  2027   The Diamond Chapter     LE6  (the formal gold-tie portrait)
- The Celebrant's Signature Portrait (LE7, the resort photograph) is now
  integrated into the closing section: it sits in the thin, gold-outlined
  rectangular frame between the closing quotation ("A Life. A Legacy.
  A Lasting Masterpiece.") and the footer - the final visual tribute of
  the site, framed with blueprint corner ticks and a soft gold glow.
- Photographs were only resized and compressed for the web (no filters,
  no retouching); faces and the original look are preserved. The original
  uploads remain untouched; optimized copies live in source/public/photos/.
- Per-chapter framing (object-position) keeps every face inside the crop
  on phones, tablets and desktops.
- Everything else is unchanged: texts, dates, venue, chapters, the 500-
  character Golden Wall, Cham's toast, the footer branding, and the innate
  music that fades in on the guest's first touch.

CONTENTS
--------
site/     The finished website, exactly as published at
          https://librado-elnas-60-5qra.zai-ai.site
            dist/               the site itself (pure HTML/CSS/JS - no
                                server, no database, nothing to install)
            start.sh            one-command runner (needs Node.js 18+)
            static-server.mjs   tiny zero-dependency server used by start.sh

source/   The editable Next.js + TypeScript + Tailwind project that builds
          the site above.
            scripts/process_photos.py   the web-optimization pipeline used
                                        for LE1 - LE7 (rerun it if you ever
                                        replace the originals in upload/).

THE EASIEST WAY TO SHARE THE INVITATION
---------------------------------------
Simply share the live link - it is already online and stays online:

    https://librado-elnas-60-5qra.zai-ai.site

Sharing it in Messenger, Viber or WhatsApp automatically shows a rich
preview card (obsidian-and-gold artwork, event title and date).

HOW TO HOST THE BUILT SITE ANYWHERE ELSE
----------------------------------------
Option A - any static host (easiest; no build step needed)
  Upload the CONTENTS of the site/dist/ folder to any static hosting:
  Netlify Drop, Cloudflare Pages, Vercel, GitHub Pages, Amazon S3,
  or your cPanel "public_html" folder. That's all - it is plain files.

Option B - run it yourself (a small VPS, a home server, a laptop)
  1. Extract this archive.
  2. bash site/start.sh
  3. Open http://localhost:3000
     (It binds 0.0.0.0 and respects the PORT environment variable.)

HOW TO CUSTOMIZE THE INVITATION
-------------------------------
Nearly every detail - names, headline, dates and times, venue and map
links, dress code with color swatches, tribute wall seeds, party-size
limit, chapter photos - lives in ONE clearly commented file:

    source/lib/event-config.ts

The six chapter photographs are already wired up there (image + pos).
To swap a photo: replace the file in source/public/photos/ (keeping the
same filename) or edit the image path, e.g.  image: "/photos/my-photo.jpg".
The closing portrait is source/public/photos/closing-portrait.jpg,
referenced in source/components/ClosingStatement.tsx.
`pos` controls the crop focus ("50% 30%" = center-x, 30% from top) so
faces stay inside the photo frame.

Edit, then rebuild:

    cd source
    npm install        (once; requires Node.js 18+ and internet access)
    npm run build      (creates source/out/ - copy its contents over
                        site/dist/ to update the site)

If you change the site's domain, set it during the build so chat-app
preview cards stay correct:

    NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build

GOOD TO KNOW
------------
- Music: generated live in the browser with WebAudio (no audio files, no
  downloads, works offline). It fades in on the guest's very first touch -
  the press-and-hold on the vault seal - and there is no sound button.
  Set  music.enabled: false  in event-config.ts for a silent invitation.
- RSVPs & guestbook: stored on each guest's own device (localStorage), so
  the site works with zero backend and no login. Existing wall entries are
  preserved on update. When you are ready to collect RSVPs centrally,
  source/lib/rsvp.ts has four functions marked "BACKEND HOOK" with
  ready-made Supabase / Firebase examples - or simply fill rsvp.webhookUrl
  in event-config.ts to POST every submission as JSON to any endpoint
  (Google Sheets via Apps Script, Make, Zapier, ...).
- Guest pass: after confirming, guests can screenshot a personalized VIP
  boarding pass (name, party size, event details).
- A .env file (DATABASE_URL placeholder) exists in the original project
  folder but is intentionally NOT included in this archive: secrets are
  never shipped, and the site does not use it.

EVENT FACTS (as configured)
---------------------------
Honoree : Engr. Librado Elnas - 60th Birthday
Date    : Thursday, January 14, 2027, 12:00 PM (Philippine Time, UTC+8)
Venue   : Hidden Cove Resort, Manoboc, Baleno, Masbate, Philippines
Attire  : Smart Formal - garden-chic elegance; a touch of gold encouraged

Questions or changes? Just ask in the chat where you received this file.
============================================================================
