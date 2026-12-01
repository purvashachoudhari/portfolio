import { esc } from "../../ui/html.js";
import { reduce } from "../../motion.js";
import { caseOpener, openerPlayer, PLAY_MS } from "../../ui/case/opener.js";
import { coverLoop } from "./coverLoop.js";
import "./NotifyCover.css";

/* NotifyCover: Dining's cover (Figma Section 6, 3293:14773: "Dining cover · 1 Idle" 3302:14805, "2 Hover"
   3302:14816): the phones on the tint and a notification bell that opens into the food dating app card
   (src/ui/case/opener.js), used by the case page's cover (mode "hero") and its Work card (mode "card"). Both draw the
   same 1440 × 900 frame, fitted to their box; the shared controller (coverLoop.js) decides when each plays, as for
   Mera's chat cover.
   The player's two modes:
     idle  the bell (its badge "1") pops, rings, and a ring pulses out, every 2 s (NotifyCover.css)
     loop  over and over: the badge pops off and the rings fade → the bell grows into the card → confetti, a hold →
           the card flips to "left the chat", a hold → the card shrinks back into the bell and a fresh badge pops in
   data-phase (NotifyCover.css): bell · badge-off · open (the card).
   Reduced motion: no playing: the card shows the bell with its badge, the cover the match card, still.
   hero: { image, alt, width, height, notify: { label, first, second } }. attrs: extra attributes for the root. */
const BADGE_MS = 150, GROW_MS = 350, SHRINK_MS = 400, REST_MS = 1200;
const LEAVE_MS = 250;   // back to idle (NotifyCover.css .is-leaving)
const HERO_DELAY = 1000;   // the case cover: the idle bell first, then the loop
const ASSETS = "/assets/cases/dining";   // the bell's parts, exported from the Figma frame

export const notifyCover = (h, mode, attrs = "") => {
  const hero = mode === "hero", still = reduce && hero;
  return `<div class="notify-cover notify-cover--${mode} ${hero ? "case-hero" : "card-img"}" role="img" aria-label="${esc(h.notify.label)}" data-phase="${still ? "open" : "bell"}"${attrs ? ` ${attrs}` : ""}>
    <div class="notify-cover-stage" aria-hidden="true">
      <img class="notify-cover-art" src="${esc(h.image)}" alt="" width="${+h.width}" height="${+h.height}" decoding="async">
      <div class="notify-group">
        <span class="notify-rings">
          <img class="notify-ring notify-ring--200" src="${ASSETS}/cover-pulse-200.svg" alt="" width="200" height="200">
          <img class="notify-ring notify-ring--160" src="${ASSETS}/cover-pulse-160.svg" alt="" width="160" height="160">
        </span>
        <span class="notify-bell">
          <img class="notify-bell-fill" src="${ASSETS}/cover-bell-fill.svg" alt="" width="92" height="92">
          <img class="notify-bell-icon" src="${ASSETS}/cover-bell.svg" alt="" width="48" height="48">
          <span class="notify-badge">1</span>
        </span>
        <div class="notify-card">${caseOpener(h.notify)}</div>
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
    [GROW_MS, () => phase("open")],
    [PLAY_MS, () => opener.play()],
    [SHRINK_MS, () => phase("bell")],
    [REST_MS, () => opener.reset()]   // shrunk: back to the match face, unseen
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
    coverLoop(root, notifyPlayer(root), { hero: root.classList.contains("notify-cover--hero"), delay: HERO_DELAY,
      scale: root.querySelector(".notify-cover-stage") }));
  return () => stops.forEach((f) => f());
}
