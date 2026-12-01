import { esc } from "../html.js";

/* CaseOpener: Dining's food dating app card, two faces (avatars, a title, one line), shown one at a time in the same
   spot. It lives in Dining's cover (src/ui/case/components/notifyCover.js), which drives it:
   openerPlayer(el).play(): a confetti burst around the card (lime and accent bits, 💚 ✨ 🫓), a hold, then the card
   flips (Y axis) to the second face; on it the food avatar fades and slides away and the emoji drops in, then a hold
   (page.css .cs-opener). reset() turns it back to the first face at once; stop() cancels a play.
   Unplayed (and with reduced motion, which never plays it): the first face, still. */
const card = (c, mod) => `<div class="cs-date cs-date--${mod}">
      <div class="cs-date-avatars"><span class="cs-date-avatar">${esc(c.you)}</span><span class="cs-date-avatar cs-date-avatar--food">${esc(c.food)}</span></div>
      <div class="cs-date-body">
        <p class="cs-date-title">${esc(c.title)} <span class="cs-date-emoji">${esc(c.emoji)}</span></p>
        <p class="cs-date-text">${esc(c.text)}</p>
      </div>
    </div>`;

/* o: { first, second } */
export const caseOpener = (o) => `<div class="cs-opener" aria-hidden="true">
    <div class="cs-opener-faces">
    ${card(o.first, "first")}
    ${card(o.second, "second")}
    </div>
    <span class="cs-opener-burst"></span>
  </div>`;

/* the beats, in ms from the start: the match held, the flip (page.css: .5 s), the second face held */
const FLIP_AT = 1500;
export const PLAY_MS = FLIP_AT + 500 + 1500;
const BURST = { confetti: 16, emoji: 6, ms: 1200 }, EMOJI = ["💚", "✨", "🫓"];

function burst(layer) {
  const bits = [], n = BURST.confetti + BURST.emoji;
  for (let i = 0; i < n; i++) {
    const emoji = i >= BURST.confetti, a = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = 150 + Math.random() * 60;
    const el = document.createElement("i");
    el.className = emoji ? "cs-burst-emoji" : `cs-burst-bit${i % 2 ? " cs-burst-bit--acc" : ""}`;
    if (emoji) el.textContent = EMOJI[i % EMOJI.length];
    el.style.cssText = `--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;--rot:${Math.round(Math.random() * 540 - 270)}deg;--delay:${Math.round(Math.random() * 120)}ms`;
    bits.push(el);
  }
  layer.replaceChildren(...bits);
  return setTimeout(() => layer.replaceChildren(), BURST.ms);
}

export function openerPlayer(el) {
  const layer = el.querySelector(".cs-opener-burst");
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const reset = () => {
    stop();
    el.classList.add("is-reset");   // back to the first face at once (no flip back), so the CSS animations restart
    el.classList.remove("is-flipped");
    layer.replaceChildren();
    void el.offsetWidth;
    el.classList.remove("is-reset");
  };
  return {
    reset, stop,
    play() {
      reset();
      timers = [burst(layer), setTimeout(() => el.classList.add("is-flipped"), FLIP_AT)];
    }
  };
}
