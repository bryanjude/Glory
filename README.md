# A Letter, Six Months Later

A one-page, mobile-first cinematic site: a short story told through scroll,
ending with an open, no-pressure invitation to talk.

## 1. Personalize it

Open `js/config.js`. Every piece of text, every photo path, the WhatsApp
number, and the accent color live there. You shouldn't need to touch
anything else for basic use.

- **Photos** — add files to `assets/images/` and point `gallery[].src` at them.
  Use real photos with reasonable file sizes (compress to ~200–400KB each;
  a tool like Squoosh works well) so the gallery stays fast on mobile.
- **Music** — add one instrumental track to `assets/music/` (mp3, ideally
  under ~4MB) and set `music.src`. It never autoplays; the visitor has to
  tap play.
- **WhatsApp number** — `whatsappNumber` should be digits only, country
  code first, no `+` or spaces (e.g. a US number would look like
  `15551234567`).
- **Letter / timeline / reflections** — these are plain arrays of short
  strings. Keep the letter's paragraphs short; they're typed out on
  screen, so long paragraphs take a while to finish typing.

## 2. Run it locally

This is plain HTML/CSS/JS — no build step. Because it uses `fetch`-free but
DOM-loaded scripts and relative asset paths, serve it over a local server
rather than opening the file directly:

```bash
cd reconnect-site
python3 -m http.server 8080
# then open http://localhost:8080
```

## 3. Host it

Works as-is on GitHub Pages or Netlify — just push/drag the whole folder.
No environment variables, no build command needed.

## 4. Structure

```
index.html            markup for every scene
css/
  variables.css        design tokens (color, type, spacing, motion)
  base.css              resets, global type, shared utility classes
  components.css        buttons, loader, nav, music player, cursor/ripple
  scenes.css             per-scene layout
js/
  config.js              <- all editable content
  sky.js                  canvas starfield (hero + interactive sky scene)
  particles.js            particle heart formation (scene 7)
  constellation.js        stars connecting into initials/date (scene 8)
  main.js                 renders config into the DOM, wires up scroll
                          reveals, nav, music player, letter typing, etc.
assets/
  images/                your photos
  music/                 your one instrumental track
  icons/                 (unused by default; free to add if you want custom icons)
```

## 5. Notes on the build

- Smooth scrolling uses **Lenis**; scroll-triggered reveals use plain
  `IntersectionObserver` (no GSAP ScrollTrigger dependency for the core
  reveals, so it degrades gracefully if a CDN is slow/blocked — the page
  still works, just with native scroll).
- The particle heart and constellation are canvas 2D, not Three.js, to
  keep things smooth on mid-range phones.
- `prefers-reduced-motion` is respected throughout: typing becomes
  instant text, particle/constellation animation settles into its final
  state immediately, and CSS transitions collapse to near-zero duration.
- Nothing here tracks or sends data anywhere. The only outbound action
  the visitor can take is opening WhatsApp, and only if they choose to.
