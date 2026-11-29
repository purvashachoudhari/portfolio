import { esc } from "../html.js";
import { reduce } from "../../motion.js";

/* CaseOpener: two "app" cards with a beat between them ("2 minutes later… →"), e.g. Dining's food dating app.
   Static (reduced motion, no JS, before it plays): both cards side by side, as in Figma; stacked on phones.
   Live: one card at a time in the same spot. The first springs in with confetti and hearts, typing dots appear, then
   the card flips (Y axis) to the second; on it the food avatar fades and slides away, the emoji drops in and the button
   wiggles once (page.css). It plays once on scroll into view; tapping it (or the Replay button) plays it again. */
const card = (c, mod) => `<div class="cs-date cs-date--${mod}">
      <div class="cs-date-avatars" aria-hidden="true"><span class="cs-date-avatar">${esc(c.you)}</span><span class="cs-date-avatar cs-date-avatar--food">${esc(c.food)}</span></div>
      <div class="cs-date-body">
        <p class="cs-date-title">${esc(c.title)} <span class="cs-date-emoji">${esc(c.emoji)}</span></p>
        <p class="cs-date-text">${esc(c.text)}</p>
        <div class="cs-date-buttons" aria-hidden="true">${c.buttons.map((b) => `<span class="cs-date-btn cs-date-btn--${esc(b.style)}">${esc(b.label)}</span>`).join("")}</div>
      </div>
    </div>`;

export const caseOpener = (o) => `<section class="cs-opener" aria-label="${esc(o.label)}">
  <div class="cs-opener-stage">
    <div class="cs-opener-faces">
    ${card(o.first, "first")}
    ${card(o.second, "second")}
    </div>
    <p class="cs-opener-later">${esc(o.later)} <span class="cs-opener-arrow" aria-hidden="true">→</span></p>
    <span class="cs-opener-typing" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="cs-opener-burst" aria-hidden="true"></span>
  </div>
  <button type="button" class="cs-opener-replay" hidden>${esc(o.replay)}</button>
</section>`;

/* the beats, in ms from the start */
const TYPE_AT = 1500, FLIP_AT = 2600, DONE_AT = 4200;
const BURST = { confetti: 16, hearts: 5, ms: 1200 };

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

export function playOpener(page, scroller) {
  const el = page.querySelector(".cs-opener");
  if (!el || reduce || !("IntersectionObserver" in window)) return () => {};
  const stage = el.querySelector(".cs-opener-stage"), layer = el.querySelector(".cs-opener-burst"), replay = el.querySelector(".cs-opener-replay");
  const STEPS = ["is-in", "is-typing", "is-flipped", "is-done"];
  let timers = [];
  const play = () => {
    timers.forEach(clearTimeout);
    el.classList.add("is-reset");   // back to the first card at once (no flip back), then restart the CSS animations
    el.classList.remove(...STEPS);
    void el.offsetWidth;
    el.classList.remove("is-reset");
    el.classList.add("is-in");
    timers = [
      burst(layer),
      setTimeout(() => el.classList.add("is-typing"), TYPE_AT),
      setTimeout(() => { el.classList.remove("is-typing"); el.classList.add("is-flipped"); }, FLIP_AT),
      setTimeout(() => el.classList.add("is-done"), DONE_AT)
    ];
  };
  el.classList.add("is-live");
  replay.hidden = false;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect(); play();
  }, { root: scroller, threshold: 0.5 });
  io.observe(el);
  stage.addEventListener("click", play);
  replay.addEventListener("click", play);
  return () => { io.disconnect(); timers.forEach(clearTimeout); stage.removeEventListener("click", play); replay.removeEventListener("click", play); };
}
