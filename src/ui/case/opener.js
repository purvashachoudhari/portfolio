import { esc } from "../html.js";

/* CaseOpener: Dining's food dating app, two "app" cards with a beat between them ("2 minutes later…"), shown one at a
   time in the same spot. It lives in Dining's cover (src/components/case/NotifyCover.js), which drives it:
   openerPlayer(el).play(): the first card springs in with confetti and hearts, typing dots appear, then the card flips
   (Y axis) to the second; on it the food avatar fades and slides away, the emoji drops in and the button wiggles once
   (page.css .cs-opener). reset() puts it back to nothing shown at once; stop() cancels a play.
   Before it plays (and with reduced motion, which never plays it) only .is-in shows the first card, still. */
const card = (c, mod) => `<div class="cs-date cs-date--${mod}">
      <div class="cs-date-avatars" aria-hidden="true"><span class="cs-date-avatar">${esc(c.you)}</span><span class="cs-date-avatar cs-date-avatar--food">${esc(c.food)}</span></div>
      <div class="cs-date-body">
        <p class="cs-date-title">${esc(c.title)} <span class="cs-date-emoji">${esc(c.emoji)}</span></p>
        <p class="cs-date-text">${esc(c.text)}</p>
        <div class="cs-date-buttons" aria-hidden="true">${c.buttons.map((b) => `<span class="cs-date-btn cs-date-btn--${esc(b.style)}">${esc(b.label)}</span>`).join("")}</div>
      </div>
    </div>`;

/* o: { first, later, second }; state: extra classes on the root (the still first card: "is-in") */
export const caseOpener = (o, state = "") => `<div class="cs-opener${state ? ` ${state}` : ""}" aria-hidden="true">
    <div class="cs-opener-faces">
    ${card(o.first, "first")}
    ${card(o.second, "second")}
    </div>
    <span class="cs-opener-typing"><i></i><i></i><i></i></span>
    <p class="cs-opener-later">${esc(o.later)}</p>
    <span class="cs-opener-burst"></span>
  </div>`;

/* the beats, in ms from the start. PLAY_MS: when the last of it (the button's wiggle, page.css) has finished */
const TYPE_AT = 1500, FLIP_AT = 2600;
export const PLAY_MS = 4300;
const BURST = { confetti: 16, hearts: 5, ms: 1200 };
const STEPS = ["is-in", "is-typing", "is-flipped"];

function burst(layer) {
  const bits = [];
  for (let i = 0; i < BURST.confetti + BURST.hearts; i++) {
    const heart = i >= BURST.confetti, a = (i / (BURST.confetti + BURST.hearts)) * Math.PI * 2 + Math.random() * 0.4, r = 110 + Math.random() * 70;
    const el = document.createElement("i");
    el.className = heart ? "cs-burst-heart" : `cs-burst-bit${i % 2 ? " cs-burst-bit--acc" : ""}`;
    if (heart) el.textContent = "💚";
    el.style.cssText = `--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r - 40)}px;--rot:${Math.round(Math.random() * 540 - 270)}deg;--delay:${Math.round(Math.random() * 120)}ms`;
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
    el.classList.add("is-reset");   // back to nothing shown at once (no flip back), so the CSS animations restart
    el.classList.remove(...STEPS);
    layer.replaceChildren();
    void el.offsetWidth;
    el.classList.remove("is-reset");
  };
  return {
    reset, stop,
    play() {
      reset();
      el.classList.add("is-in");
      timers = [
        burst(layer),
        setTimeout(() => el.classList.add("is-typing"), TYPE_AT),
        setTimeout(() => { el.classList.remove("is-typing"); el.classList.add("is-flipped"); }, FLIP_AT)
      ];
    }
  };
}
