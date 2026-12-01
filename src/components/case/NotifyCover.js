import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import { caseOpener, openerPlayer, PLAY_MS } from "../../ui/case/opener.js";
import { coverLoop } from "./coverLoop.js";
import "./NotifyCover.css";

/* NotifyCover: Dining's cover (Figma Section 6, 3293:14773: "Dining cover · 1 Idle" 3293:14710, "2 Hover" 3297:14385):
   the phones on the tint and a notification bell that opens into the food dating app (src/ui/case/opener.js), used by
   the case page's cover (mode "hero") and its Work card (mode "card"). Both draw the same 1440 × 900 stage, scaled to
   their box; the shared controller (coverLoop.js) decides when each plays, as for Mera's chat cover.
   The player's two modes:
     idle  the bell (its badge "1") pops, rings and pulses every 2 s (NotifyCover.css)
     loop  over and over: the badge pops off → the bell morphs into the card → the opener plays → a hold → the card
           shrinks back into the bell and a fresh badge pops in
   data-phase (NotifyCover.css): bell · badge-off · open (the card) · closing (the card fading, then back to the bell).
   Reduced motion: no playing: the card shows the bell with its badge, the cover the match card, still.
   hero: { image, alt, width, height, notify: { label, first, later, second } }. attrs: extra attributes for the root. */
const BADGE_MS = 150, GROW_MS = 200, HOLD_MS = 1500, CLOSE_MS = 200, SHRINK_MS = 450, REST_MS = 900;
const LEAVE_MS = 250;   // back to idle (NotifyCover.css .is-leaving)
const HERO_DELAY = 1000;   // the case cover: the idle bell first, then the loop

const bell = `<svg class="notify-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`;

export const notifyCover = (h, mode, attrs = "") => {
  const hero = mode === "hero", still = reduce && hero;
  return `<div class="notify-cover notify-cover--${mode} ${hero ? "case-hero" : "card-img"}" role="img" aria-label="${esc(h.notify.label)}" data-phase="${still ? "open" : "bell"}"${attrs ? ` ${attrs}` : ""}>
    <div class="notify-cover-stage" aria-hidden="true">
      <img class="notify-cover-art" src="${esc(h.image)}" alt="" width="${+h.width}" height="${+h.height}" decoding="async">
      <div class="notify-slot">
        <span class="notify-blob"></span>
        ${caseOpener(h.notify, still ? "is-in" : "")}
        <span class="notify-bell">${bell}<span class="notify-badge">1</span></span>
      </div>
    </div>
  </div>`;
};

function notifyPlayer(root) {
  const opener = openerPlayer(root.querySelector(".cs-opener"));
  const phase = (p) => { root.dataset.phase = p; };
  /* the loop, as [how long the step lasts, the step] */
  const LOOP = [
    [BADGE_MS, () => phase("badge-off")],
    [GROW_MS, () => phase("open")],                    // the bell grows into the card…
    [PLAY_MS + HOLD_MS, () => opener.play()],          // …the app plays on it as it lands
    [CLOSE_MS, () => phase("closing")],
    [SHRINK_MS + REST_MS, () => { opener.reset(); phase("bell"); }]
  ];
  let timer = 0, running = false;
  const later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const run = (i) => { const [ms, step] = LOOP[i % LOOP.length]; step(); later(ms, () => run(i + 1)); };
  return {
    loop() {
      if (reduce || running) return;
      running = true; root.classList.remove("is-leaving"); run(0);
    },
    idle() {
      if (reduce || !running) return;
      running = false; opener.stop();
      root.classList.add("is-leaving"); phase("bell");
      later(LEAVE_MS, () => { opener.reset(); root.classList.remove("is-leaving"); });
    },
    stop() { clearTimeout(timer); opener.stop(); running = false; }
  };
}

/* starts every notification cover in a page (the case cover, the Work card); returns the cleanup */
export function initNotifyCovers(page) {
  const stops = [...page.querySelectorAll(".notify-cover")].map((root) =>
    coverLoop(root, notifyPlayer(root), { hero: root.classList.contains("notify-cover--hero"), delay: HERO_DELAY, scale: true }));
  return () => stops.forEach((f) => f());
}
