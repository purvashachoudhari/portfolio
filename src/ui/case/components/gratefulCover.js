import { esc } from "../../html.js";
import { reduce } from "../../../motion.js";
import { coverLoop } from "./coverLoop.js";
import "./chatBubbles.css";   // the typing dots' bounce and the bubbles' pop (chat-bounce / chat-pop keyframes)
import "./gratefulCover.css";

/* GratefulCover: Grateful's cover (Figma 3342:14427 idle, 3342:14495 final): the exported frame (cover.png: the cream,
   the laptop and the phone) with the wish bubbles drawn over it, used by the case page's cover (mode "hero") and its
   Work card (mode "card"), on the shared controller (coverLoop.js), like Mera's chat cover.
     idle  the typing dots at the top of the stack
     loop  the dots go; the five wishes pop in one under another, POP_GAP apart, each squeezing into its short form
           SQUEEZE_AT after it lands (its spare letters collapse out, so the bubble narrows); a beat, then the reply
           pops in; a hold; it all fades out, back to the dots for DOTS_MS, and again
     hero: idle for HERO_DELAY, then the loop for as long as the page is open.
     card: idle; the loop while the card is hovered or focused, a quick fade back to the dots when that ends. Touch
           screens: idle only; a tap opens the case.
   Reduced motion: no playing; both show the final state (the five short wishes and the reply).
   hero: { image, width, height, cover: { label, wishes: [{ full, short }], reply } }. attrs: extra attributes for the root. */
const POP_GAP = 450, SQUEEZE_AT = 250, SQUEEZE_MS = 200, BEAT_MS = 500, HOLD_MS = 2000, FADE_MS = 300, DOTS_MS = 1000, LEAVE_MS = 250;
const HERO_DELAY = 1000;

/* a wish as letters: kept ones (gc-k) stay; the rest (gc-x) collapse when it squeezes, and a kept letter whose case
   changes (H → h) swaps for its short form (gc-a), which grows in. `short` is matched into `full` in order */
function letters(full, short) {
  let j = 0, out = "";
  for (const ch of full) {
    if (j < short.length && ch.toLowerCase() === short[j].toLowerCase()) {
      out += ch === short[j] ? `<span class="gc-k">${esc(ch)}</span>` : `<span class="gc-x">${esc(ch)}</span><span class="gc-a">${esc(short[j])}</span>`;
      j++;
    } else out += `<span class="gc-x">${esc(ch)}</span>`;
  }
  return out + [...short.slice(j)].map((ch) => `<span class="gc-a">${esc(ch)}</span>`).join("");
}

export const gratefulCover = (h, mode, attrs = "") => {
  const hero = mode === "hero", c = h.cover, done = reduce ? " is-in is-short" : "";
  return `<div class="gc gc--${mode} ${hero ? "case-hero" : "card-img"}" role="img" aria-label="${esc(c.label)}"${attrs ? ` ${attrs}` : ""}>
    <div class="gc-stage" aria-hidden="true">
      <img class="gc-art" src="${esc(h.image)}" alt="" width="${+h.width}" height="${+h.height}" decoding="async">
      <div class="gc-layer${reduce ? "" : " is-dots"}">
        <div class="gc-stack">
          <span class="gc-bubble gc-typing"><i></i><i></i><i></i></span>
          ${c.wishes.map((w, i) => `<p class="gc-bubble gc-wish${i === c.wishes.length - 1 ? " gc-wish--last" : ""}${done}">${letters(w.full, w.short)}</p>`).join("")}
        </div>
        <p class="gc-reply${reduce ? " is-in" : ""}">${esc(c.reply)}</p>
      </div>
    </div>
  </div>`;
};

/* the player for one cover's layer: { loop(), idle(), stop() } (coverLoop.js) */
function wishes(layer) {
  const bubbles = [...layer.querySelectorAll(".gc-wish")], reply = layer.querySelector(".gc-reply");
  let timers = [], running = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const reset = () => { bubbles.forEach((b) => b.classList.remove("is-in", "is-short")); reply.classList.remove("is-in"); layer.classList.add("is-dots"); };
  const round = () => {
    layer.classList.remove("is-dots", "is-out");
    bubbles.forEach((b, i) => { at(i * POP_GAP, () => b.classList.add("is-in")); at(i * POP_GAP + SQUEEZE_AT, () => b.classList.add("is-short")); });
    const replyAt = (bubbles.length - 1) * POP_GAP + SQUEEZE_AT + SQUEEZE_MS + BEAT_MS, outAt = replyAt + HOLD_MS;
    at(replyAt, () => reply.classList.add("is-in"));
    at(outAt, () => layer.classList.add("is-out"));
    at(outAt + FADE_MS, () => { reset(); layer.classList.remove("is-out"); });
    at(outAt + FADE_MS + DOTS_MS, () => { clear(); round(); });
  };
  return {
    loop() { if (reduce || running) return; running = true; clear(); round(); },
    idle() {
      if (reduce || !running) return;
      running = false; clear();
      layer.classList.add("is-out", "is-leaving");
      at(LEAVE_MS, () => { reset(); layer.classList.remove("is-out", "is-leaving"); });
    },
    stop() { clear(); running = false; }
  };
}

/* starts every Grateful cover in a page (the case cover, the Work card); returns the cleanup */
export function initGratefulCovers(page) {
  const stops = [...page.querySelectorAll(".gc")].map((root) => {
    const hero = root.classList.contains("gc--hero");
    return coverLoop(root, wishes(root.querySelector(".gc-layer")), { hero, delay: hero ? HERO_DELAY : 0 });
  });
  return () => stops.forEach((f) => f());
}
