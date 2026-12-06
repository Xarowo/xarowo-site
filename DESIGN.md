# Xarowo design system

## Color
- Brand blue `#1F63F1` (--blue): header, hero, call-to-action band, links, primary buttons
- White `#FFFFFF`: content background, text on blue
- Ink `#0A1536` (--ink): body text on white (a deep tone of the brand blue)
- Mist `#EEF3FF` (--mist): image placeholder only
- Line `rgba(31,99,241,.2)`: dividers, input underlines
The logo mark is white on transparent, so it only appears on blue.

## Type
- Moderniz (assets/fonts, woff2 + otf): all headings, nav, buttons, labels
- System sans: paragraphs, form text and email addresses (Moderniz has no Polish letters, arrows or a usable @)
- Wordmark size is computed from the font's real glyph widths so it fills the page width exactly

## Shape and motion
- Buttons: pill, fill-wipe on hover. Covers: 18px radius. No shadows except the cookie card.
- One orchestrated moment: wordmark letters rise, then the waveform fades in and follows the pointer
- Page-to-page cross-fade via CSS View Transitions. Everything respects prefers-reduced-motion.

## Added in v2
- Interactive: drum pads + 124 BPM loop (WebAudio, no files, no third parties), clickable waveform, tilt on covers, release dialog, count-up stats, scroll progress, hero parallax
- CMS-driven: hero, release counter (timer_*), About (data/aboutpage.json), contact (data/contactpage.json), legal operator details (data/legalpage.json)
- Do not put Polish letters (ł, ą, ę, ó...) in Moderniz headings: the font lacks them. Body text is fine.

## Added in v3
- Hero: interactive dot field (replaces the waveform). Dots swell and repel around the cursor; a click sends a ripple through the grid
- Menu: full-screen circular-reveal menu on every page (Esc closes, background is inert while open); links cover the pages incl. Bio and Privacy
- Beat section: 6-instrument step sequencer (16 steps, 8 on phones), tempo 90-150 BPM, Randomize and Clear
- Motion: blue page wipe between pages, headline words rise on scroll, covers unmask on scroll, ticker speeds up and reverses with scroll direction
- Admin: Genres are an add / remove list (Admin > O mnie)

## Added in v4
- /tools/: 10 studio calculators (note values to ms/Hz, reverb decay and pre-delay, arrangement length, DJ tempo match, Camelot keys, Hz to note, dB, streaming loudness check, file size, frequency map with tone). All client-side. Click any result to copy. A sticky BPM bar with tap tempo drives them
- Gentle mouse-wheel smoothing (only for mouse wheels, never trackpads, touch or reduced-motion)
- Reserved class names: `.in` is added by the scroll-reveal script, never style it. Tool inputs use `.fi`, Bio uses `.bi`

## Added in v5
- Hero title letters react to the cursor (data-fx): letters lift and turn hollow near the pointer. Used on main titles only
- Counter: counts down to a future timer_date, or counts up since the last release ("Out for ...")
- assets/data.js is a build-time snapshot of the CMS data, used only when the page is opened as a local file (fetch is blocked there). The live site always reads the JSON files
- Smooth scroll: eased mouse-wheel, keyboard (Space, PgUp/PgDn, Home/End, arrows) and in-page anchors. Trackpads, touch and reduced-motion keep native scrolling
- Custom cursor (fine pointers only): dot + trailing ring, labels (Open / Listen / Copy), steps aside over text fields and dialogs. To remove it, delete the `cursor();` call at the end of assets/site.js
- Icons: new blue app icon (favicon.ico/png, apple-touch-icon). Links carry ?v=2 to bust browser caches

## Added in v6: dark mode
- Tokens: `--paper` (page), `--tile` (inputs/result tiles), `--ink`, `--mist`, `--line`, `--soft`, `--link` (blue used for text/links) switch per theme; `--blue` (brand fills: header, hero, buttons, Bio page) and `--navy` never change
- Light is the default for everyone (system setting is ignored). The menu has Light / Dark. Choosing Dark is stored as `xarowo_theme` (local storage), listed in the privacy policy. A tiny script in the head applies it before first paint, so there is no flash
- Contrast audited on every page, the open menu and the release dialog in all four combinations (system light/dark x forced light/dark): no real failures. Dark text-blue is #7BA5FF (6.7:1 on the dark page); #1F63F1 is only used for fills and large graphics
- Never hard-code `#fff` or `var(--blue)` for text or surfaces on theme-following pages; use the tokens
