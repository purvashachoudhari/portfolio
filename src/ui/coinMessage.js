import { COIN_MESSAGES } from "../content/coins.js";
import { reduce } from "../motion.js";
import "./coinMessage.css";

/* CoinMessage: the comment pill just above the race stats (coinMessage.css; copy in src/content/coins.js). Only loaded
   with COINS_ENABLED, by src/scene/coins.js. Always on once the intro camera has landed; only its line changes:
     lapStarted()        the idle line ("Scroll to run…"): when the camera lands, and at every new lap
     coinCollected(key)  that station's line, when the first coin of its stretch is collected; it stays until the next
   A change: the text fades out, swaps and fades back in (OUT_MS each way) while the pill bumps (1 → 1.04 → 1) and its
   width eases to the new text's. Reduced motion: a plain crossfade, no bump, the width snaps.
   The text is an aria-live (polite) region. Desktop: 8 px above the race stats (the km / time pill), right-aligned to
   it (its box, measured on resize), so a longer line grows leftwards and a second line upwards; phones (no race
   stats): above the bottom tab bar. */
const OUT_MS = 100;

const el = document.createElement("p");
el.className = "coin-msg glass-dark";
el.innerHTML = `<span class="coin-msg-text" aria-live="polite"></span>`;
document.body.appendChild(el);
const text = el.firstElementChild;

const stats = document.querySelector(".watch");
const place = () => {
  const r = stats?.getBoundingClientRect();
  if (!r || !r.width) return;
  el.style.setProperty("--coin-right", `${window.innerWidth - r.right}px`);
  el.style.setProperty("--coin-bottom", `${window.innerHeight - r.top + 8}px`);
};
if (stats) new ResizeObserver(place).observe(stats);
/* a resize: let the pill fit its text again (its width is otherwise held for the width animation) */
window.addEventListener("resize", () => { place(); el.style.width = ""; });
place();

let line = "", swap = 0;
function show(next) {
  if (next === line) return;
  line = next;
  clearTimeout(swap);
  if (!el.classList.contains("is-on")) {   // the first line: no change to animate, the pill just fades in
    text.textContent = next; el.classList.add("is-on");
    return;
  }
  text.classList.add("is-swapping");
  swap = setTimeout(() => {
    const from = el.offsetWidth;
    text.textContent = next;
    if (!reduce) {
      /* the new natural width, then ease to it from the old one */
      el.style.width = ""; const to = el.offsetWidth;
      el.style.width = `${from}px`; void el.offsetWidth; el.style.width = `${to}px`;
      el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump");
    }
    text.classList.remove("is-swapping");
  }, OUT_MS);
}

/* a new lap (and the moment the camera lands): the idle line */
export function lapStarted() { show(COIN_MESSAGES.idle); }

/* the first coin of a station's stretch: that station's line */
export function coinCollected(station) { const next = COIN_MESSAGES.stations[station]; if (next) show(next); }
