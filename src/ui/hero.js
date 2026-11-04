import { $, reduce } from "../utils.js";
import { HERO } from "../content/hero.js";

/* hero text, top left: copy lives in src/content/hero.js.
   Typed in as the intro camera flies in. Screen readers get the full text from the visually hidden copies;
   the animated characters are aria-hidden. Every character is laid out from the start (just invisible),
   so the text never reflows while it types. */
export const TYPE_TITLE_MS = 35;      // per title character
export const TYPE_SUB_MS = 15;        // per subheading character
export const CARET_HOLD_MS = 1000;    // caret keeps blinking this long after the last character

$("heroTitleSr").textContent = HERO.title;
$("heroSubSr").textContent = HERO.sub;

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
const sub = chars($("heroSub"), [HERO.sub]);
const caret = document.createElement("span"); caret.className = "caret";

let t0 = null, done = false;
function show(list, n) { for (let i = 0; i < n; i++) list[i].classList.add("on"); }
function placeCaret(list, n) { const at = list[n - 1]; if (at && caret.previousSibling !== at) at.after(caret); }
function finish() {
  if (done) return; done = true;
  show(title, title.length); show(sub, sub.length); placeCaret(sub, sub.length);
  hero.classList.add("typed");                                          // divider fades in
  setTimeout(() => caret.classList.add("out"), CARET_HOLD_MS);           // then the caret fades out
}
/* completes the typing at once (any skip input during the intro) */
export const finishTyping = finish;

function step(now) {
  if (done) return;
  t0 ??= now;
  const ms = now - t0, nTitle = Math.min(title.length, Math.floor(ms / TYPE_TITLE_MS));
  show(title, nTitle);
  if (nTitle < title.length) placeCaret(title, Math.max(1, nTitle));
  else {
    const nSub = Math.min(sub.length, Math.floor((ms - title.length * TYPE_TITLE_MS) / TYPE_SUB_MS));
    show(sub, nSub); placeCaret(nSub ? sub : title, nSub || title.length);
    if (nSub >= sub.length) return finish();
  }
  requestAnimationFrame(step);
}
/* start typing once the title font is in (max ~1.2 s), so the half-typed title never reflows when Outfit swaps in */
const fontReady = document.fonts ? Promise.race([document.fonts.load("800 1em Outfit"), new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
if (reduce) { finish(); caret.remove(); }
else fontReady.then(() => { if (!done) requestAnimationFrame(step); });   // starts with the intro fly-in
