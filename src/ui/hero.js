import { $, reduce } from "../utils.js";
import { HERO } from "../content/hero.js";
import { ui } from "../state.js";

/* hero text, top left: copy lives in src/content/hero.js.
   The title types in as the intro camera flies in (every character laid out from the start, just invisible, so it
   never reflows); then the subheading loops through HERO.phrases: type, hold, delete, pause, next.
   Screen readers get the title and all phrases once from the visually hidden copies; the animated text is aria-hidden. */
export const TYPE_TITLE_MS = 35;      // per title character
export const TYPE_PHRASE_MS = 45;     // per phrase character, typing
export const DELETE_PHRASE_MS = 25;   // per phrase character, deleting
export const HOLD_PHRASE_MS = 1600;   // a typed phrase stays this long
export const GAP_PHRASE_MS = 400;     // pause after deleting, before the next phrase

const phrases = HERO.phrases;
$("heroTitleSr").textContent = HERO.title;
$("heroSubSr").textContent = phrases.join(", ");

/* split text into invisible character spans; returns them in typing order */
function chars(el, parts) {
  const out = [];
  parts.forEach((text, i) => {
    if (i) el.appendChild(document.createElement("br"));
    for (const ch of text) { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; el.appendChild(s); out.push(s); }
  });
  return out;
}
const hero = document.querySelector(".hero");
const title = chars($("heroTitle"), [HERO.title]);
const caret = document.createElement("span"); caret.className = "caret";
const subEl = $("heroSub"), line = document.createElement("span");

/* ---------- rotating subheading ---------- */
/* paused while the tab is hidden or a section page is open: it just waits, then carries on from the same character */
/* the line's height is reserved from the start (one line), so nothing jumps when it begins or as phrases change */
if (!reduce) hero.querySelector(".hero-sub").classList.add("rotating");
const paused = () => document.hidden || ui.page !== null;
let rotating = false;
function rotate() {
  if (rotating) return; rotating = true;
  subEl.textContent = ""; subEl.append(line, caret);
  let i = 0, n = 0, mode = "type";
  const tick = () => {
    if (paused()) return setTimeout(tick, 250);
    const p = phrases[i];
    if (mode === "type") {
      line.textContent = p.slice(0, ++n);
      if (n >= p.length) { mode = "delete"; return setTimeout(tick, HOLD_PHRASE_MS); }
      return setTimeout(tick, TYPE_PHRASE_MS);
    }
    line.textContent = p.slice(0, --n);
    if (n > 0) return setTimeout(tick, DELETE_PHRASE_MS);
    mode = "type"; i = (i + 1) % phrases.length;
    setTimeout(tick, GAP_PHRASE_MS);
  };
  tick();
}

let t0 = null, done = false;
function show(list, n) { for (let i = 0; i < n; i++) list[i].classList.add("on"); }
function placeCaret(list, n) { const at = list[n - 1]; if (at && caret.previousSibling !== at) at.after(caret); }
function finish() {
  if (done) return; done = true;
  show(title, title.length);
  hero.classList.add("typed");          // divider fades in
  if (reduce) { caret.remove(); subEl.textContent = phrases.join(" · "); }   // all phrases, no animation
  else rotate();                        // the caret moves down and stays with the rotating line
}
/* completes the title at once (any skip input during the intro) */
export const finishTyping = finish;

function step(now) {
  if (done) return;
  t0 ??= now;
  const nTitle = Math.min(title.length, Math.floor((now - t0) / TYPE_TITLE_MS));
  show(title, nTitle); placeCaret(title, Math.max(1, nTitle));
  if (nTitle >= title.length) return finish();
  requestAnimationFrame(step);
}
/* start typing once the title font is in (max ~1.2 s), so the half-typed title never reflows when Archivo Black swaps in */
const fontReady = document.fonts ? Promise.race([document.fonts.load("1em 'Archivo Black'"), new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
if (reduce) finish();
else fontReady.then(() => { if (!done) requestAnimationFrame(step); });   // starts with the intro fly-in
