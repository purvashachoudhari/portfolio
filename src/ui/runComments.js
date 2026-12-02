import { COMMENTS } from "../content/comments.js";
import { lap } from "../scene/course.js";
import { stations } from "../scene/race/stations.js";
import { cardSettledAt } from "./hud.js";
import { reduce } from "../motion.js";
import { slideIn } from "./pillSlide.js";
import "./runComments.css";

/* RunComments: the comment pill just above the race stats (runComments.css; copy in src/content/comments.js). Only
   loaded with COMMENTS_ENABLED, by src/scene/island.js, which calls updateComments(s) every frame.
   Hidden while the intro camera flies in, then always on. Its line is the stretch she's on (by her lap position, so it
   follows her both ways and a new lap is "start" again): "start" up to the first flag, then from just past each
   station's flag (the same flags as the banner cards) that station's line. While a banner card is sliding in, a new
   line waits until it has settled (hud.js cardSettledAt).
   First line: the pill slides in (THE pill slide, src/ui/pillSlide.js). A change: the text fades out, swaps and fades
   back in (OUT_MS each way) while its width eases to the new text's, and on desktop the pill bumps (1 → 1.04 → 1, 200 ms).
   Reduced motion: a plain crossfade, no bump, the width snaps.
   The text is an aria-live (polite) region. Desktop: 8 px above the race stats (the km / time pill), right-aligned to
   it (its box, measured on resize), so a longer line grows leftwards; phones (no race
   stats): above the nav pill, 13 px, always one line at a fixed height. */
const OUT_MS = 100;

const el = document.createElement("p");
el.className = "run-comment glass-dark";
el.innerHTML = `<span class="run-comment-text" aria-live="polite"></span>`;
document.body.appendChild(el);
const text = el.firstElementChild;

const stats = document.querySelector(".watch");
const place = () => {
  const r = stats?.getBoundingClientRect();
  if (!r || !r.width) return;
  el.style.setProperty("--comment-right", `${window.innerWidth - r.right}px`);
  el.style.setProperty("--comment-bottom", `${window.innerHeight - r.top + 8}px`);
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
  if (!el.classList.contains("is-on")) {   // the first line: no change to animate, the pill slides in
    text.textContent = next; el.classList.add("is-on"); slideIn([el]);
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

/* the stretch at lap position p: the last flag she is past, or "start" before the first */
const keyAt = (p) => { let key = "start"; for (const st of stations) if (p > st.s) key = st.label.toLowerCase(); return key; };

/* every frame, from the island loop: s = her distance along the course */
export function updateComments(s) {
  if (document.documentElement.classList.contains("intro")) return;   // HUD still hidden (preloader or intro fly-in)
  const next = COMMENTS[keyAt(lap(s))] ?? COMMENTS.start;
  if (next !== line && performance.now() >= cardSettledAt()) show(next);
}
