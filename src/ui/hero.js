import { $, reduce } from "../utils.js";
import { HERO } from "../content/hero.js";
import { typewriter } from "./typewriter.js";

/* hero text, top left: copy lives in src/content/hero.js.
   The greeting shows at once; the title types in as the intro camera flies in (every character laid out from the start,
   just invisible, so it never reflows); then the divider and the proof line fade in, and the proof line types its items
   one at a time on a loop (src/ui/typewriter.js), or shows them all at once with reduced motion.
   Screen readers get the title and the proof line once each from visually hidden copies; the animated text is aria-hidden. */
const TYPE_TITLE_MS = 35;               // per title character

$("heroGreeting").textContent = HERO.greeting;
$("heroTitleSr").textContent = `${HERO.title.lead.replace(/\n/g, " ")} ${HERO.title.punch}`;
/* proof line: hidden static copy for screen readers, then the visible text (typed, or static with reduced motion) and a caret */
const sub = $("heroSub");
sub.innerHTML = `<span class="sr"></span><span class="hero-sub-text" aria-hidden="true"></span>`;
sub.firstChild.textContent = HERO.proof.join(", ");
const subText = sub.lastChild;
let subLoop = null;
if (reduce) subText.textContent = HERO.proof.join("  ·  ");
else {
  sub.classList.add("looping");
  const subCaret = document.createElement("span"); subCaret.className = "caret"; subCaret.setAttribute("aria-hidden", "true");
  sub.appendChild(subCaret);
  subLoop = typewriter(subText, HERO.proof, { watch: document.querySelector(".hero") });
}

/* split text into invisible character spans, appended to el; returns them in typing order. A "\n" is a space plus a line
   break shown on phones only (.hero-br, hud.css) */
function chars(el, text, out = []) {
  for (const ch of text) {
    if (ch === "\n") { const br = document.createElement("br"); br.className = "hero-br"; el.appendChild(br); }
    const s = document.createElement("span"); s.className = "ch"; s.textContent = ch === "\n" ? " " : ch; el.appendChild(s); out.push(s);
  }
  return out;
}
/* the title: the lead wraps naturally, then the punch on its own unbreakable line (.hero-punch is display:block, nowrap) */
function titleChars(el, { lead, punch }) {
  const out = chars(el, lead);
  const p = document.createElement("span"); p.className = "hero-punch"; el.appendChild(p);
  return chars(p, punch, out);
}
const hero = document.querySelector(".hero");
const title = titleChars($("heroTitle"), HERO.title);
const caret = document.createElement("span"); caret.className = "caret";

let t0 = null, done = false;
function show(list, n) { for (let i = 0; i < n; i++) list[i].classList.add("on"); }
function placeCaret(list, n) { const at = list[n - 1]; if (at && caret.previousSibling !== at) at.after(caret); }
function finish() {
  if (done) return; done = true;
  show(title, title.length);
  hero.classList.add("typed");          // divider and proof line fade in
  subLoop?.start();                     // then the proof line starts typing
  if (reduce) caret.remove(); else caret.classList.add("out");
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
/* ...and not before the island's loader has faded (src/scene/island.js sends scene:revealed), so it starts with the fly-in */
const sceneRevealed = new Promise((r) => document.addEventListener("scene:revealed", r, { once: true }));
if (reduce) finish();
else Promise.all([fontReady, sceneRevealed]).then(() => { if (!done) requestAnimationFrame(step); });
